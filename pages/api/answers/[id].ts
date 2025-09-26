import { Answer, AnswerByIdQuery } from "../../../models"
import { NextApiRequest, NextApiResponse } from 'next'
import _ from "lodash"
import fs from 'fs'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    const { id } = req.query
    
    if (!id || typeof id !== 'string') {
        return res.status(400).json({ error: 'ID parameter is required' })
    }

    const answers = JSON.parse(fs.readFileSync('data.json', 'utf-8'))
    
    const answer: Answer = _.find(answers, { id })
    return res.status(200).send(answer)
}
