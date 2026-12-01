interface Team {
  name: string;
  iconPath: string | undefined;
}

interface Settings {
  server: string;
}

export interface HackathonConfig {
  team: Team;
  settings: Settings;
}
