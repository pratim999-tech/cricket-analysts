import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp, getDocs, query, where } from "firebase/firestore";

export interface MatchAnalyticsPayload {
  matchId: string;
  title: string;
  team1Name: string;
  team1Score: string;
  team2Name: string;
  team2Score: string;
  result: string;
  manOfTheMatch: string;
  topScorer: string;
  topBowler: string;
  summary: string;
}

/**
 * Interceptor utility called within the live cricket API fetch cycle.
 * It checks if a match has just finished, and if so, autosaves the scorecard to `match_analytics`.
 */
export const processAndSaveCompletedMatch = async (matchData: any) => {
  if (matchData.status !== "completed" && matchData.status !== "finished") {
    return; // Ignore ongoing or upcoming matches
  }

  try {
    // Prevent duplicate saves by checking if this matchId is already saved
    const analyticsRef = collection(db, "match_analytics");
    const q = query(analyticsRef, where("matchId", "==", matchData.id.toString()));
    const existing = await getDocs(q);

    if (!existing.empty) {
      console.log(`[Auto-Save] Match ${matchData.id} analytics already exist. Skipping.`);
      return;
    }

    // Build the payload
    const payload: MatchAnalyticsPayload = {
      matchId: matchData.id.toString(),
      title: `${matchData.team1.name} vs ${matchData.team2.name} - Final Scorecard`,
      team1Name: matchData.team1.name,
      team1Score: matchData.team1.score || "N/A",
      team2Name: matchData.team2.name,
      team2Score: matchData.team2.score || "N/A",
      result: matchData.result || "Match Completed",
      manOfTheMatch: matchData.manOfTheMatch || "TBD",
      topScorer: matchData.topScorer || "TBD",
      topBowler: matchData.topBowler || "TBD",
      summary: matchData.summary || "Full match statistics and final scorecard have been generated.",
    };

    await addDoc(analyticsRef, {
      ...payload,
      createdAt: serverTimestamp(),
    });
    console.log(`[Auto-Save] Successfully saved match ${matchData.id} to analytics.`);
  } catch (error) {
    console.error("[Auto-Save] Error saving match analytics:", error);
  }
};

/**
 * Mock trigger for the Admin Dashboard to test the auto-save functionality.
 */
export const triggerMockMatchCompletion = async () => {
  const mockCompletedMatch = {
    id: `mock-${Date.now()}`,
    status: "completed",
    team1: { name: "India", score: "212/4 (20 ov)" },
    team2: { name: "England", score: "198/8 (20 ov)" },
    result: "India won by 14 runs",
    manOfTheMatch: "Virat Kohli (82*)",
    topScorer: "Virat Kohli (82*)",
    topBowler: "Jasprit Bumrah (3/24)",
    summary: "An electrifying clash saw India defend a solid total against a strong English batting lineup. Kohli's masterclass anchored the innings.",
  };

  await processAndSaveCompletedMatch(mockCompletedMatch);
};
