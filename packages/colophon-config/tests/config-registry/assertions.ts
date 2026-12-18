import type { CphConfigRegistry } from "@nickrobison/colophon-config";

export type Expect<T extends true> = T;
export type HasKey<K extends PropertyKey> = K extends keyof CphConfigRegistry ? true : false;
export type LacksKey<K extends PropertyKey> = K extends keyof CphConfigRegistry ? false : true;
