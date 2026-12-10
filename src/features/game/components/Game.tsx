import type { BootCallbacks } from "../../ending/boot-sequence";
import { useGameFlow } from "../../../hooks/useGameFlow";
import { TOPIC_ORDER } from "../../../types/content.types";
import { EndingScreen } from "../../ending/components/EndingScreen";
import { HomeScreen } from "../../home/components/HomeScreen";
import { ModuleIntroScreen } from "../../modules/components/ModuleIntroScreen";
import { ModuleRestoredScreen } from "../../modules/components/ModuleRestoredScreen";
import { OpeningScreen } from "../../opening/components/OpeningScreen";
import { QuizFeedbackScreen } from "../../quiz/components/QuizFeedbackScreen";
import { QuizScreen } from "../../quiz/components/QuizScreen";
import { StoryIntroScreen } from "../../story/components/StoryIntroScreen";
import { useJsonResource } from "../../../hooks/useJsonResource";
import { ContentLoadingState } from "../../../components/ui/ContentLoadingState";
import { parseGameStory, parseQuestions } from "../../../data/content-loader";
import type { GameStory, Question, TopicId } from "../../../types/content.types";
import { useI18n } from "../../../i18n/useI18n";

export function Game({ onComplete, onEnding, onReveal, desktopReady }: BootCallbacks) {
  const { messages } = useI18n();
  const { data, error, retry } = useJsonResource("game/questions.json", parseQuestions);
  const story = useJsonResource("game/story.json", parseGameStory);
  if (!data || !story.data) {
    const failure = error ?? story.error;
    return <ContentLoadingState label="CYCU OS / INITRAMFS" message={failure ?? messages.loading.game} onRetry={failure ? () => { retry(); story.retry(); } : undefined} />;
  }
  return <LoadedGame plot={story.data} questions={data} onComplete={onComplete} onEnding={onEnding} onReveal={onReveal} desktopReady={desktopReady} />;
}
function LoadedGame({ plot, questions, onComplete, onEnding, onReveal, desktopReady }: BootCallbacks & { plot: GameStory; questions: Record<TopicId, readonly Question[]> }) {
  const game = useGameFlow(questions, plot.opening.length);
  const { state } = game;
  return <div className="game-scene" key={`${state.phase}-${state.topicIndex}-${state.questionIndex}-${state.openingIndex}`}>{renderScreen()}</div>;
  function renderScreen() {
  switch (state.phase) {
    case "home": return <HomeScreen home={plot.home} onStart={game.start} />;
    case "opening": return <OpeningScreen item={plot.opening[state.openingIndex]} onNext={game.advanceOpening} onSkip={game.skipOpening} />;
    case "story": return <StoryIntroScreen intro={plot.intro} onAccept={game.acceptProject} />;
    case "moduleIntro": return <ModuleIntroScreen topic={game.topic} topicIndex={state.topicIndex} topicCount={TOPIC_ORDER.length} scene={plot.scenes[game.topic]} onOpen={game.openModule} />;
    case "quiz": return <QuizScreen topic={game.topic} question={game.question} questionIndex={state.questionIndex} questionCount={game.questions.length} onAnswer={game.answer} />;
    case "feedback": return state.feedback ? <QuizFeedbackScreen reaction={state.feedback.correct ? plot.scenes[game.topic].correctReaction : plot.scenes[game.topic].wrongReaction} feedback={state.feedback} onContinue={game.continueFeedback} /> : null;
    case "restored": return <ModuleRestoredScreen story={plot.scenes[game.topic].restored} topic={game.topic} topicIndex={state.topicIndex} onContinue={game.continueModule} />;
    case "ending": return <EndingScreen onPublish={onComplete ?? game.returnHome} onPrepare={onEnding} onReveal={onReveal} desktopReady={desktopReady} />;
  }
  }
}
