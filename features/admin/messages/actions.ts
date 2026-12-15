"use server";

import { checkId, run } from "../server/run-change";
import * as messages from "./server/messages";

export async function setMessageReadAction(id: string, read: boolean) {
  return run(async () => messages.setMessageRead(checkId(id), read === true));
}

export async function deleteMessageAction(id: string) {
  return run(async () => messages.deleteMessage(checkId(id)));
}
