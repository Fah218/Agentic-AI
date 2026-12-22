import {
  StateGraph,
  START,
  END,
  StateSchema,
} from "@langchain/langgraph";

import * as z from "zod";



model = ChatOpenAI(model='gpt-4o-mini');

class EvaliutionSchema(BaseModel){


    "feedback" : str = Field(description: 'Detailked feedback for the essay');
    "score": int = Field(description: 'Score out of 10' , ge=0 , le=10);


}



structured_model = model.with_structured_output(EvaluationSchema);

prompt = f'Evaluate the language quality of the following '
structured_model.invoke(prompt).feedback;



class UPSCState(TypeDict){
      "essay": str,
      "language_feedback": str,
      "analysis_feedback": str,
      "clarity_feedback": str,
      "overall_feedback": str,
      "individual_scores": Annotated[list[int],BinaryOperatorAggregate.add]
      "avg_score": float

}