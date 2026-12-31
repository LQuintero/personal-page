import { ListItemProps } from "./ListItemProps";

export interface HomePageProps {
    title: string;
    subtitle: string;
    focus: string;
    list: ListItemProps[];
    styleScriptSrc?: string;
    styleDependencyScriptSrc?: string;
  }
  