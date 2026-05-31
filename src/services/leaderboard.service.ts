import type { LeaderboardSnapshot } from "../types";
import { LeaderboardRepository } from "../repositories/leaderboard.repository";

export class LeaderboardService {
  async getSnapshot(): Promise<LeaderboardSnapshot> {
    const [allTime, daily] = await Promise.all([
      LeaderboardRepository.getAllTime(20),
      LeaderboardRepository.getDaily(20),
    ]);

    return { allTime, daily };
  }
}
