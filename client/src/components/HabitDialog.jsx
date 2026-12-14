import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import './HabitDialog.css';

export default function HabitDialog({ title, onDismiss, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog ref={ref} className="habit-dialog" aria-labelledby="habit-dialog-title"
      onCancel={onDismiss} onClick={event => {
        if (event.target === event.currentTarget) onDismiss();
      }}>
      <div>
        <div className="panel-heading">
          <h2 id="habit-dialog-title">{title}</h2>
          <button type="button" className="dismiss" aria-label="Close" onClick={onDismiss}><X size={20} /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
