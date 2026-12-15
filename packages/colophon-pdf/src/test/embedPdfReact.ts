/**
 * Builds the `@embedpdf/react` mock for tests that stub only the stage and
 * interaction hooks. Each test supplies its own stage capability via
 * `mocks`; the interaction capability defaults to a static stub when the
 * test does not provide one.
 */

const defaultInteraction = {
  hasTool: () => true,
  registerTool: () => () => {},
  activateTool: () => {},
  getActiveToolId: () => "pointer",
};

const defaultInteractionState = {
  activeToolId: "pointer" as string | null,
  tools: [] as unknown[],
};

export function embedPdfReactMock(mocks: {
  stage: unknown;
  stageState: unknown;
  interaction?: unknown;
  interactionState?: unknown;
}) {
  const interaction = mocks.interaction ?? defaultInteraction;
  const interactionState = mocks.interactionState ?? defaultInteractionState;
  return {
    useStage: () => mocks.stage,
    useStageState: (select?: (state: unknown) => unknown) =>
      select ? select(mocks.stageState) : mocks.stageState,
    useInteraction: () => interaction,
    useInteractionState: (select?: (state: unknown) => unknown) =>
      select ? select(interactionState) : interactionState,
  };
}
