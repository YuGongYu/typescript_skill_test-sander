import { Answer, Company } from "../models";
import { useEffect, useState } from "react";

import CompanyViewer from "../components/CompanyViewer";
import axios from "axios";


export default function Home() {
  const [companies, setCompanies] = useState<Company[] | undefined>(
    undefined
  );
  const [answers, setAnswers] = useState<Answer[] | undefined>(undefined);

  useEffect(() => {
    axios.get("/api/companies").then((response) => setCompanies(response.data));
    axios.get("/api/answers").then((response) => setAnswers(response.data));
  }, []);

  return (
    <div>
      <h1>Home</h1>
      {companies && <CompanyViewer companies={companies} />}
      {answers && (
        <p>There is a total of {answers.length} answers in the dataset.</p>
      )}
    </div>
  );
};
