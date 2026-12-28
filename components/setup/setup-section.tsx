import type { ReactNode } from "react";

type SetupSectionProps = {
  id: string;
  title: string;
  children: ReactNode;
};

export function SetupSection({ id, title, children }: SetupSectionProps) {
  return (
    <section aria-labelledby={id} className="flex flex-col items-start gap-4">
      <h2 id={id} className="type-heading">
        {title}
      </h2>
      {children}
    </section>
  );
}
