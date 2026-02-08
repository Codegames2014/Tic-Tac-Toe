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
    .length(9)
    .describe('The current state of the Tic-Tac-Toe board. Use null for empty cells.'),
  player: z.union([z.literal('X'), z.literal('O')]).describe('The current player.'),
});
export type AISuggestedMoveInput = z.infer<typeof AISuggestedMoveInputSchema>;

const AISuggestedMoveOutputSchema = z.object({
  move: z
    .number()
    .int()
    .min(0)
    .max(8)
    .describe('The index (0-8) of the AI-suggested move on the board.'),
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

  Given the current board state and the current player, suggest the best move for the player.
  Explain your reasoning, briefly. Return the index (0-8) of the cell on the board for the suggested move.

  Board state:
  0 | 1 | 2
  --+---+--
  3 | 4 | 5
  --+---+--
  6 | 7 | 8

  Board:
  {{#each board}}{{#if this}}{{{this}}}{{else}} {{/if}}{{#unless @last}} | {{/unless}}{{/each}}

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
