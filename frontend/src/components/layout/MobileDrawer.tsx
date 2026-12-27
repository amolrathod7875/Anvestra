import { Sidebar } from './Sidebar';

export function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 md:hidden" onClick={onClose} aria-hidden="true" />
      <div className="fixed inset-y-0 left-0 z-50 md:hidden">
        <Sidebar onClose={onClose} open />
      </div>
    </>
  );
}
