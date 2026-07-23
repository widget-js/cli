import type { Answers, Question } from 'inquirer'
import inquirer from 'inquirer'

async function promptChecker<T extends Question>(prompt: T, checker?: (answer: any) => boolean): Promise<any> {
  const answer: Answers = await inquirer.prompt([prompt])
  if (checker) {
    if (checker(answer)) {
      return answer[prompt.name!]
    }
    else {
      return promptChecker(prompt, checker)
    }
  }
  return answer[prompt.name!]
}

export default promptChecker
