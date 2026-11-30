import { ApplicationRepository } from "../repositories/application.repository.js";
import { assertNonEmpty } from "../utils/validation.js";
import { toApplicationUpdateDTO } from "../dto/application.dto.js";

export class NotFoundError extends Error {}
export class ForbiddenError extends Error {}

export const ApplicationService = {
  createApplication(userId, data) {
    assertNonEmpty(data.company, "company");
    assertNonEmpty(data.jobTitle, "jobTitle");
    if (data.userId !== undefined && data.userId !== userId) {
      throw new ForbiddenError("Access denied.");
    }
    // only copy over the job fields, same allowlist as updates
    const safeData = toApplicationUpdateDTO(data);
    return ApplicationRepository.create({ userId, ...safeData });
  },

  getUserApplications(userId) {
    return ApplicationRepository.findAllByUser(userId);
  },

  async updateApplication(userId, applicationId, updates) {
    const existing = await ApplicationRepository.findById(applicationId);
    if (!existing) throw new NotFoundError("Application not found.");
    if (existing.userId !== userId) throw new ForbiddenError("Access denied.");

    const sanitizedData = toApplicationUpdateDTO(updates);
    return ApplicationRepository.update(applicationId, sanitizedData);
  },

  async deleteApplication(userId, applicationId) {
    const existing = await ApplicationRepository.findById(applicationId);
    if (!existing) throw new NotFoundError("Application not found.");
    if (existing.userId !== userId) throw new ForbiddenError("Access denied.");

    return ApplicationRepository.delete(applicationId);
  }
};