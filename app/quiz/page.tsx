import type { Metadata } from 'next';
import { QuizForm } from './QuizForm';

// Третя версія під рекламу: без блоків лендінгу й без виходів на сторону,
// лише питання й форма. noindex — щоб сторінка не конкурувала в пошуку
// з головною; на рекламу це ніяк не впливає.
export const metadata: Metadata = {
  title: 'Buldak оптом — порахувати партію',
  description: 'Чотири питання — і менеджер надішле прайс Buldak із цінами під ваш обʼєм. Від 5 ящиків, склад у Києві.',
  robots: { index: false, follow: false },
};

export default function QuizPage() {
  return <QuizForm />;
}
