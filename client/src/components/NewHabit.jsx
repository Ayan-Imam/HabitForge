import { useState } from 'react';
import HabitDialog from './HabitDialog';
import HabitIcon, { habitIcons } from './HabitIcon';
import './NewHabit.css';

export default function NewHabit({ busy, message, onDismiss, onSave }) {
  const [icon, setIcon] = useState('check');
  return (
    <HabitDialog title="New habit" onDismiss={onDismiss}>
      <form className="new-habit" onSubmit={event => {
        event.preventDefault();
        const fields = Object.fromEntries(new FormData(event.currentTarget));
        onSave({ ...fields, title: fields.title.trim(), icon });
      }}>
        <label>Habit name
          <input name="title" required pattern=".*\S.*" placeholder="Read 20 pages" />
        </label>
        <div className="preferences">
          <label>Frequency
            <select name="frequency">
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
            </select>
          </label>
          <label>Habit color<input type="color" name="color" defaultValue="#ff602e" /></label>
        </div>
        <fieldset>
          <legend>Icon</legend>
          <div>
            {Object.keys(habitIcons).map(name => (
              <button key={name} type="button" aria-pressed={name === icon} onClick={() => setIcon(name)}
                aria-label={'Choose ' + name} title={name}>
                <HabitIcon name={name} size={19} />
              </button>
            ))}
          </div>
        </fieldset>
        {message && <p role="alert">{message}</p>}
        <button className="primary" disabled={busy}>{busy ? 'Saving…' : 'Create habit'}</button>
      </form>
    </HabitDialog>
  );
}
