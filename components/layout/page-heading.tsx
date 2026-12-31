import type { ReactNode } from "react";

type PageHeadingProps = {
  title: string;
  description?: string;
  children?: ReactNode;
};

export default function PageHeading({ title, description, children }: PageHeadingProps) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        {description ? <p>{description}</p> : null}
      </div>
      {children}
    </div>
  );
}
