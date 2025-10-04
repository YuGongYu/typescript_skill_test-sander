import type { NextApiRequest, NextApiResponse } from 'next';
import { answers as mockAnswers } from '@/lib/api/mockData';
import type { AnswersQuery } from '../../../models';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const answers = getAnswers(req.query);

  return res.status(200).send(answers);
}

export function getAnswers(query: AnswersQuery) {
  const { isin, start, end, ids, user }: AnswersQuery = query;

  let answers = structuredClone(mockAnswers);
  if (isin) {
    answers = answers.filter(answer => isin.split(',').includes(answer.company.isin));
  }
  if (start) {
    answers = answers.filter(answer => new Date(answer.created) > new Date(start));
  }
  if (end) {
    answers = answers.filter(answer => new Date(answer.created) < new Date(end));
  }
  if (ids) {
    answers = answers.filter(answer => ids.split(',').includes(answer.id));
  }
  if (user) {
    answers = answers.filter(answer => answer.user === user);
  }
  return answers;
}
