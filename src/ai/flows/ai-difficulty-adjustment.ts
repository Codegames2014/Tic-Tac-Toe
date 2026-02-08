'use server';

/**
 * @fileOverview AI difficulty adjustment flow.
 *
 * This file defines a Genkit flow that dynamically adjusts the AI opponent's difficulty
 * based on the player's recent performance. The AI difficulty is adjusted by modifying
 * the prompt sent to the AI model.
 *
 * - adjustAIDifficulty - The exported function to initiate the difficulty adjustment flow.
 * - AdjustAIDifficultyInput - The input type for the adjustAIDifficulty function, including player's win rate.
 * - AdjustAIDifficultyOutput - The output type for the adjustAIDifficulty function (currently void).
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AdjustAIDifficultyInputSchema = z.object({
  playerWinRate: z
    .number()
    .describe("The player's win rate over the last n games (0 to 1)."),
  currentDifficulty: z.enum(['easy', 'medium', 'hard', 'impossible']).describe('The current difficulty level of the AI.'),
});
export type AdjustAIDifficultyInput = z.infer<typeof AdjustAIDifficultyInputSchema>;

const AdjustAIDifficultyOutputSchema = z.object({
  newDifficulty: z.enum(['easy', 'medium', 'hard', 'impossible']).describe('The new difficulty level of the AI.'),
});
export type AdjustAIDifficultyOutput = z.infer<typeof AdjustAIDifficultyOutputSchema>;


export async function adjustAIDifficulty(input: AdjustAIDifficultyInput): Promise<AdjustAIDifficultyOutput> {
  return adjustAIDifficultyFlow(input);
}

const adjustAIDifficultyPrompt = ai.definePrompt({
  name: 'adjustAIDifficultyPrompt',
  input: {schema: AdjustAIDifficultyInputSchema},
  output: {schema: AdjustAIDifficultyOutputSchema},
  prompt: `You are an AI game difficulty adjuster. Based on the player's win rate of {{playerWinRate}} and the current difficulty of {{currentDifficulty}}, suggest a new AI difficulty level. The available difficulty levels are easy, medium, hard, and impossible.

  - If the player's win rate is > 0.7 and current difficulty is not 'impossible', increase the difficulty by one level.
  - If the player's win rate is < 0.3 and current difficulty is not 'easy', decrease the difficulty by one level.
  - Otherwise, keep the difficulty the same.
  
  Respond with only the new difficulty name (e.g., "hard").`,
});

const adjustAIDifficultyFlow = ai.defineFlow(
  {
    name: 'adjustAIDifficultyFlow',
    inputSchema: AdjustAIDifficultyInputSchema,
    outputSchema: AdjustAIDifficultyOutputSchema,
  },
  async input => {
    const {output} = await adjustAIDifficultyPrompt(input);
    //console.log("prompt output is: " + JSON.stringify(output));
    return output!;
  }
);
