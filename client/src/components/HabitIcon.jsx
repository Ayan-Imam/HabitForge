import {
  BookOpen, Check, Droplet, Dumbbell, Flower2, Footprints, Languages, Move, Music, NotebookPen,
} from 'lucide-react';

export const habitIcons = {
  check: Check, book: BookOpen, flower: Flower2, dumbbell: Dumbbell, droplet: Droplet,
  footprints: Footprints, languages: Languages, notebook: NotebookPen, move: Move, music: Music,
};

export default function HabitIcon({ name, ...props }) {
  const Icon = Object.hasOwn(habitIcons, name) ? habitIcons[name] : Check;
  return <Icon aria-hidden="true" {...props} />;
}
