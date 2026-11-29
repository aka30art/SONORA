import { createService } from "./service";
import { repository } from "./store";

/** Service bound to the Node JSON file store; used only by the API route handlers. */
export const {
  createProject, updateProject, deleteProject, startSession, getSessionView, runCommand,
  recordCopy, addGenerationNote, projectDetail, listProjects,
} = createService(repository);
