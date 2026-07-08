import { createDeepAgent } from "deepagents";
import { copilotkitMiddleware } from "@copilotkit/sdk-js/langgraph";
import { tool } from "langchain";
import { z } from "zod";
import { copilotkitCustomizeConfig } from "@copilotkit/sdk-js/langgraph"; 
import { ChatOpenAI } from "@langchain/openai";
import { SystemMessage } from "@langchain/core/messages";
import { Command } from "@langchain/langgraph";
import { createMiddleware } from "langchain";


//custom graph tool base
import {
  Annotation,
  StateGraph,
  START,
  END,
} from "@langchain/langgraph";

// ------------------
// Graph State
// ------------------
const GraphState = Annotation.Root({
  messages: Annotation<any[]>({
    value: (x, y) => x.concat(y),
    default: () => [],
  }),

  observed_steps: Annotation<string[]>({
    value: (_, y) => y,
    default: () => [],
  }),

  copilotkit: Annotation<any>({
    value: (_, y) => y,
    default: () => ({}),
  }),
});

// ------------------
// Step Progress Tool
// ------------------
const stepProgressTool = tool(
  async (args) => args,
  {
    name: "step_progress_tool",
    description: "Reports the current steps being executed",
    schema: z.object({
      steps: z.array(z.string()),
    }),
  }
);

// ------------------
// Graph Node
// ------------------
async function frontendActionsNode(state: any, config: any) {
  const modifiedConfig = copilotkitCustomizeConfig(config, {
    emitIntermediateState: [
      {
        stateKey: "observed_steps",
        tool: "step_progress_tool",
        toolArgument: "steps",
      },
    ],
  });

  const model = new ChatOpenAI({
    model: "gpt-4",
  }).bindTools([
    ...(state.copilotkit?.actions ?? []),
    stepProgressTool,
  ]);

  const response = await model.invoke(
    [
      new SystemMessage(
        "You are a task performer. Whenever you perform a task, call step_progress_tool with a list of steps before giving the final answer."
      ),
      ...state.messages,
    ],
    modifiedConfig
  );

  if (response.tool_calls?.[0]?.name === "step_progress_tool") {
    return new Command({
      goto: "__end__",
      update: {
        messages: [response],
        observed_steps: response.tool_calls[0].args.steps,
      },
    });
  }

  return new Command({
    goto: "__end__",
    update: {
      messages: [response],
    },
  });
}

// ------------------
// Create Graph
// ------------------
const graph = new StateGraph(GraphState)
  .addNode("frontend_actions", frontendActionsNode)
  .addEdge(START, "frontend_actions")
  .addEdge("frontend_actions", END);

export const agent = graph.compile();




// //custom graph mutual

// import { Annotation, StateGraph, START, END } from "@langchain/langgraph";
// import { copilotkitEmitState } from "@copilotkit/sdk-js/langgraph";
// import { AIMessage } from "@langchain/core/messages";

// // --------------------
// // Middleware (optional validation only)
// // --------------------
// export const observedStepsMiddleware = createMiddleware({
//   name: "AgentState",
//   stateSchema: z.object({
//     observed_steps: z.array(z.string()).default([]),
//   }),
// });

// // --------------------
// // Graph State
// // --------------------
// const GraphState = Annotation.Root({
//   messages: Annotation<any[]>({
//     value: (x, y) => x.concat(y),
//     default: () => [],
//   }),

//   observed_steps: Annotation<string[]>({
//     value: (_, y) => y,
//     default: () => [],
//   }),
// });

// // --------------------
// // Node
// // --------------------
// async function chatNode(state: any, config: any) {
//   const steps = [
//     "Analyzing input data...",
//     "Identifying key patterns...",
//     "Generating recommendations...",
//     "Formatting final output...",
//   ];

//   state.observed_steps = [];

//   for (const step of steps) {
//     state.observed_steps.push(step);

//     await copilotkitEmitState(config, {
//       observed_steps: state.observed_steps,
//     });

//     await new Promise((r) => setTimeout(r, 1000));
//   }

//   const finalMessage = "Analysis completed successfully.";

//   await copilotkitEmitState(config, {
//     messages: [
//       {
//         role: "assistant",
//         content: finalMessage,
//       },
//     ],
//   });

//   return state;
// }

// --------------------
// Graph
// --------------------
// const graph = new StateGraph(GraphState)
//   .addNode("chat", chatNode)
//   .addEdge(START, "chat")
//   .addEdge("chat", END);

// // --------------------
// // Compile Agent
// // --------------------
// export const agent = graph.compile();

// // --------------------
// // Runtime export (IMPORTANT)
// // --------------------
// export const agents = {
//   sample_agent: agent,
// };



//buildin agent -state sharing 
// export const observedStepsMiddleware = createMiddleware({
//     name: "AgentState",
//     stateSchema: z.object({
//         observed_steps: z.array(z.string()).default([]),
//     }),
// });

// import { stateStreamingMiddleware, stateItem } from "@copilotkit/sdk-js/langgraph-middlewares"; 

// const stepProgressTool = tool(
//     async (args) => args,
//     {
//         name: "step_progress_tool",
//         description: "Reports the current steps being executed",
//         schema: z.object({ steps: z.array(z.string()) }),
//     }
// );

// export const agent = createDeepAgent({
//     model: "openai:gpt-5.4",
//     tools: [stepProgressTool],
//     middleware: [
//         observedStepsMiddleware,
//         copilotkitMiddleware,
//         stateStreamingMiddleware(  
//             stateItem({ stateKey: "observed_steps", tool: "step_progress_tool", toolArgument: "steps" })  
//         ),  
//     ],
//     systemPrompt: "You are a task performer. Report your steps using step_progress_tool.",
// });




//reading /writting state agent
// Define the state as a middleware. The default flows through automatically.
// export const languageStateMiddleware = createMiddleware({
//     name: "AgentState",
//     stateSchema: z.object({
//         language: z.enum(["english", "spanish"]).default("english"),
//     }),
// });



//state rendering
// export const searchesStateMiddleware = createMiddleware({
//     name: "AgentState",
//     stateSchema: z.object({
//         searches: z.array(z.object({
//             query: z.string(),
//             done: z.boolean(),
//         })).default([]),
//     }),
// });
// import { copilotkitEmitState } from "@copilotkit/sdk-js/langgraph"; 

// // Inside a custom tool or middleware hook where you have config/state:
// async function emitResearchProgress(state: any, config: any) {
//     state.searches = [
//         { query: "Initial research", done: false },
//         { query: "Retrieving sources", done: false },
//         { query: "Forming an answer", done: false },
//     ];
//     await copilotkitEmitState(config, state); 

//     for (const search of state.searches) {
//         await new Promise((resolve) => setTimeout(resolve, 1000));
//         search.done = true;
//         await copilotkitEmitState(config, state); 
//     }
// }


//intrupts

// import { interrupt } from "@langchain/langgraph";

// export const agentNameMiddleware = createMiddleware({
//     name: "AgentState",
//     stateSchema: z.object({
//         agentName: z.string().optional(),
//     }),
//     beforeModel: async (state) => {
//         if (!state.agentName) {
//             // Interrupt and wait for the user to respond with a name
//             const name = await interrupt("Before we start, what would you like to call me?"); 
//             return { agentName: name };
//         }
//     },
// });

//display only
export const yourStateMiddleware = createMiddleware({
    name: "YourAgentState",
    stateSchema: z.object({
        yourAdditionalProperty: z.string().optional(),
    }),
});

const getWeather = tool(
    async ({ location }) => `The weather in ${location} is sunny.`,
    {
        name: "get_weather",
        description: "Get the weather for a given location.",
        schema: z.object({ location: z.string().describe("The location to get the weather for") }),
    }
);

// export const agent = createDeepAgent({
//     model: "openai:gpt-4o",
//     tools: [getWeather],
//     middleware: [copilotkitMiddleware,languageStateMiddleware
//     ],
//     systemPrompt: "You are a helpful research assistant.",
// });


