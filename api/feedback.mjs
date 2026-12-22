import { handleFeedback } from '../server/feedback-core.mjs';

export default async function handler(request, response) {
  return handleFeedback(request, response);
}
