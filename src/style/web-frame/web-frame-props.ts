export interface WebFrameProps {
  uri?: string;
  html?: string;
  label: string;
  script: string;
  scriptless: boolean;
  allows(url: string): boolean;
  onMessage(text: string): void;
  onLoadStart(): void;
  onLoadEnd(): void;
  onError(description: string): void;
  onNavigate(url: string): void;
  onBlocked(url: string): void;
}
