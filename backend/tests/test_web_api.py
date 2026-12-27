"""Offline adapter tests: no DDGS, Crawl4AI, Cohere or Groq network calls."""
import json
import unittest
from unittest.mock import AsyncMock, patch
from fastapi.testclient import TestClient
import backend.app.web_api as api


def decode(text):
    result=[]
    for frame in text.strip().split('\n\n'):
        lines=frame.splitlines()
        if lines and lines[0].startswith('event: '):
            result.append((lines[0][7:],json.loads(lines[1][6:])))
    return result


def reviewed(verdict='PASS'):
    return {'answer':'**Definition**\n\nGrounded claim. [2]', 'verified':True,'verdict':verdict,
            'evidence':[{'id':2,'title':'Paper','url':'https://example.org/paper','passages':[{'text':'private payload not returned'}]},
                        {'id':7,'title':'Uncited','url':'https://example.org/other'}],
            'timings':{'Planning':0.1,'Verification':0.2},'logical_llm_calls':3,'rounds':1,'websites_found':5,'websites_crawled':4,
            'research_plan':{'mode':'smart'},'issues':[],'claim_ledger':{'internal':'not public'}}

class API(unittest.TestCase):
    def setUp(self): self.client=TestClient(api.app)
    def test_health_liveness(self):
        self.assertEqual(self.client.get('/health').json()['status'],'ok')
    def test_success_stream_and_actual_stage(self):
        async def fake(question,*,mode,history,on_stage):
            self.assertEqual(question,'test question');self.assertEqual(mode,'smart')
            self.assertEqual(history,[{'role':'user','content':'Prior question'}])
            on_stage({'stage':'Planning','status':'running','elapsed':None,'round':0,'secret':'not forwarded'})
            on_stage({'stage':'Planning','status':'completed','elapsed':0.1,'round':0})
            return reviewed()
        with patch.object(api,'research',fake):
            r=self.client.post('/search',json={'question':' test question ','mode':'smart','history':[{'role':'user','content':'Prior question'}]})
        self.assertEqual(r.status_code,200);self.assertIn('text/event-stream',r.headers['content-type']);events=decode(r.text)
        self.assertEqual([e[0] for e in events],['start','stage','stage','result'])
        result=events[-1][1];self.assertEqual(result['verdict'],'PASS');self.assertEqual(result['sources'],[{'id':'2','title':'Paper','url':'https://example.org/paper'}]);self.assertNotIn('secret',r.text);self.assertNotIn('private payload',r.text);self.assertNotIn('claim_ledger',r.text)
    def test_partial_remains_partial(self):
        with patch.object(api,'research',AsyncMock(return_value=reviewed('PARTIAL'))):
            r=decode(self.client.post('/search',json={'question':'q'}).text)[-1][1]
        self.assertEqual(r['verdict'],'PARTIAL');self.assertTrue(r['verified'])
    def test_unreviewed_draft_never_exposed(self):
        result=reviewed();result.update(verified=False,answer='unchecked draft [2]')
        with patch.object(api,'research',AsyncMock(return_value=result)):
            r=decode(self.client.post('/search',json={'question':'q'}).text)[-1][1]
        self.assertEqual(r['verdict'],'ERROR');self.assertNotIn('unchecked draft',r['answer']);self.assertEqual(r['sources'],[])
    def test_clarification(self):
        with patch.object(api,'research',AsyncMock(return_value={'answer':'Which model?','verdict':'CLARIFY','verified':False})):
            r=decode(self.client.post('/search',json={'question':'q'}).text)[-1][1]
        self.assertEqual(r['answer'],'Which model?');self.assertEqual(r['verdict'],'CLARIFY')
    def test_exception_does_not_leak_secret(self):
        with patch.object(api,'research',AsyncMock(side_effect=RuntimeError('SECRET_KEY'))):
            r=self.client.post('/search',json={'question':'q'})
        self.assertEqual(decode(r.text)[-1][0],'error');self.assertNotIn('SECRET_KEY',r.text)
    def test_reject_invalid_request(self):
        for body in [{'question':'  '},{'question':'q','mode':'unknown'},{'question':'q','history':[{'role':'system','content':'x'}]},{'question':'x'*1001},{'question':'q','api_key':'secret'}]:
            self.assertEqual(self.client.post('/search',json=body).status_code,422)
    def test_block_cross_origin(self):
        self.assertEqual(self.client.post('/search',json={'question':'q'},headers={'Origin':'https://evil.example'}).status_code,403)
    def test_dangerous_source_links_excluded(self):
        result=reviewed();result['answer']='Fact [2][3][4]';result['evidence']=[{'id':2,'url':'javascript:alert(1)'},{'id':3,'url':'https://username:pass@example.org'},{'id':4,'url':'https://example.org'}]
        self.assertEqual([s['id'] for s in api.public_result(result,1)['sources']],['4'])
    def test_gate_busy(self):
        with patch.object(api._gate,'locked',return_value=True):
            self.assertEqual(self.client.post('/search',json={'question':'q'}).status_code,409)

if __name__=='__main__':unittest.main()
