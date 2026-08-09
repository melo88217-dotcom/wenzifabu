import { basename, join } from "node:path";
import { createFileRepository } from "./repository";

const dataFile = join(
  process.cwd(),
  ".data",
  basename(process.env.APP_DATA_FILENAME ?? "app.json")
);

export const repository = createFileRepository(dataFile);
