import { it, expect, vi } from 'vitest';
import { ConductorAgent } from '../orchestrator/conductor';

vi.mock('../agents/voice-interviewer', () => ({}));

it('records a typed verifier result and finite scoring data', async () => {
  const logs: Array<{agentType:string; performanceScore:number; output:unknown}> = [];
  const db = {
    question: { findUnique: async () => ({}) },
    agentLog: { create: async ({data}: {data: typeof logs[number]}) => logs.push(data) },
  };
  const agent = new ConductorAgent(db as unknown as ConstructorParameters<typeof ConductorAgent>[0]);
  const result = await agent.processResponse({
    interviewId: 'fixture', questionId: 'test', questionText: 'Explain data flow',
    position: 'Engineer', questionCategory: 'technical',
    transcript: 'React uses one-way data binding with props flowing from parent to child components.',
  });
  expect(logs.map(l => l.agentType)).toEqual(['ANALYZER','TAGGER','SCORER','VERIFIER']);
  expect(logs.every(l => Number.isFinite(l.performanceScore))).toBe(true);
  expect(logs[3].output).toEqual(result.verified);
  expect(result.verified).toHaveProperty('confidence_score');
  expect(result.verified).toHaveProperty('is_accurate', true);
});
