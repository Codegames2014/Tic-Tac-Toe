'use server';

/**
 * @fileOverview This file contains the Genkit flow for providing AI-suggested moves in a Tic-Tac-Toe game.
 *
 * - getSuggestedMove - A function that takes the current board state and returns the AI's suggested move.
 * - AISuggestedMoveInput - The input type for the getSuggestedMove function.
 * - AISuggestedMoveOutput - The return type for the getSuggestedMove function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AISuggestedMoveInputSchema = z.object({
  board: z
    .array(z.union([z.literal('X'), z.literal('O'), z.literal(null)]))
    .describe('The current state of the Tic-Tac-Toe board as a flat array. Use null for empty cells.'),
  player: z.union([z.literal('X'), z.literal('O')]).describe('The current player.'),
  gridSize: z.number().int().min(3).max(7).describe('The size of the grid (e.g., 3 for 3x3).'),
});
export type AISuggestedMoveInput = z.infer<typeof AISuggestedMoveInputSchema>;

const AISuggestedMoveOutputSchema = z.object({
  move: z
    .number()
    .int()
    .min(0)
    .max(48)
    .describe('The index (0-48) of the AI-suggested move on the board.'),
  reasoning: z
    .string()
    .optional()
    .describe('Explanation of why the AI made that move. Optional.'),
});
export type AISuggestedMoveOutput = z.infer<typeof AISuggestedMoveOutputSchema>;

export async function getSuggestedMove(input: AISuggestedMoveInput): Promise<AISuggestedMoveOutput> {
  return aiSuggestedMoveFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiSuggestedMovePrompt',
  input: {schema: AISuggestedMoveInputSchema},
  output: {schema: AISuggestedMoveOutputSchema},
  prompt: `You are an expert Tic-Tac-Toe player providing move suggestions.
  
  Given the current board state (as a flat array), the grid size, and the current player, suggest the best move for the player.
  A move is an index in the flat array. Your goal is to get {{{gridSize}}} in a row (horizontally, vertically, or diagonally).
  Explain your reasoning, briefly. Return the index of the cell on the board for the suggested move.

  Grid Size: {{{gridSize}}}x{{{gridSize}}}

  Board (flat array representation):
  {{#each board}}
    {{#if this}}{{this}}{{else}}null{{/if}}{{#unless @last}}, {{/unless}}
  {{/each}}

  Current player: {{{player}}}
  `,
});

const aiSuggestedMoveFlow = ai.defineFlow(
  {
    name: 'aiSuggestedMoveFlow',
    inputSchema: AISuggestedMoveInputSchema,
    outputSchema: AISuggestedMoveOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
