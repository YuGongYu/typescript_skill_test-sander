import fs from 'node:fs';
import type { NextApiRequest, NextApiResponse } from 'next';
import type { Answer, AnswersQuery } from '../../../models';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { isin, start, end, ids, user }: AnswersQuery = req.query;
  let answers = JSON.parse(fs.readFileSync('data.json', 'utf-8')) as Answer[];

  if (isin) {
    answers = answers.filter(answer => answer.company.isin === isin);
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

  return res.status(200).send(answers);
}
