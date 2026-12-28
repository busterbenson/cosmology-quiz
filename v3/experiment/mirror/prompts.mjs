// Positive endorsements only. Blank, unsure and skip carry no weight.
// The research benchmark maps old answers to these candidate statements.
export const prompts=[
 ['River','You’re sitting by a river. Which of these feel true to you?',[
  ['ask-stone-experience','Even a stone in the river has some kind of inner experience.'],
  ['ask-natural-persons','The river itself could be someone I have a relationship with.'],
  ['ask-sacred-nature','There’s something sacred in nature itself.'],
  ['ask-spirit-messages','A person could receive a real message from a spirit.']]],
 ['Machine','Imagine a machine you could talk to for years. Which possibilities do you take seriously?',[
  ['ask-machine-feeling','A machine could feel something.'],
  ['divine-ai','An AI could literally become a god.'],
  ['ask-ai-practice','Talking with an AI is already part of my spiritual life.']]],
 ['Limits','What might we discover if science had all the time in the world?',[
  ['ask-permanent-limits','Some questions would still be beyond us.'],
  ['ask-spacetime','Space and time come from something deeper.','no'],
  ['ask-math-identity','The universe itself is a mathematical structure.'],
  ['ask-fine-tuning','The laws of physics look deliberately set up for life.']]],
 ['Connections','Which of these ideas could you get behind?',[
  ['ask-independence','Nothing can exist entirely on its own.','no'],
  ['ask-opposites','Light and dark need each other for either to exist.'],
  ['ask-natural-spirituality','My spiritual life would still make sense without the supernatural.']]],
 ['Experience','Which claims about consciousness do you take seriously?',[
  ['quantum-mind','Just watching could change the outcome of a quantum experiment.'],
  ['ask-machine-feeling','A machine could experience something from the inside.'],
  ['ask-stone-experience','Even a stone has some kind of inner experience.']]]
];
