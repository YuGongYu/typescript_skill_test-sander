import _ from 'lodash';
import type { NextApiRequest, NextApiResponse } from 'next';
import { answers } from '@/lib/api/mockData';
import type { Company } from '../../../models';

export default async function handler(_req: NextApiRequest, res: NextApiResponse) {
  const companies = getCompanies();
  return res.status(200).send(companies);
}

export function getCompanies() {
  const companies = [] as Company[];

  const answersByCompany = _.groupBy(answers, 'company.isin');
  for (const isin of Object.keys(answersByCompany)) {
    // biome-ignore lint/style/noNonNullAssertion: exists
    const company = _.first(answersByCompany[isin])!.company;
    companies.push({
      ...company,
    });
  }
  return companies;
}
