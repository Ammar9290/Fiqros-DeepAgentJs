import { createDeepAgent } from "deepagents";
import { copilotkitMiddleware } from "@copilotkit/sdk-js/langgraph";
import { tool } from "langchain";
import { z } from "zod";
import { copilotkitCustomizeConfig } from "@copilotkit/sdk-js/langgraph"; 
import { ChatOpenAI } from "@langchain/openai";
import { SystemMessage } from "@langchain/core/messages";
import { Command } from "@langchain/langgraph";
//custom graph tool base
// const stepProgressTool = tool(
//     async (args) => args,
//     {
//         name: "step_progress_tool",
//         description: "Reports the current steps being executed",
//         schema: z.object({ steps: z.array(z.string()) }),
//     }
// );

// async function frontendActionsNode(state: any, config: any) {
//     // Configure CopilotKit to treat step_progress_tool calls as predictive of the final state
//     const modifiedConfig = copilotkitCustomizeConfig(config, {
//         emitIntermediateState: [
//             {
//                 stateKey: "observed_steps",
//                 tool: "step_progress_tool",
//                 toolArgument: "steps",
//             },
//         ],
//     });

//     const model = new ChatOpenAI({ model: "gpt-4" }).bindTools([
//         ...(state.copilotkit?.actions ?? []),
//         stepProgressTool,
//     ]);

//     const response = await model.invoke(
//         [
//             new SystemMessage("You are a task performer. Pretend doing tasks you are given, report the steps using step_progress_tool."),
//             ...state.messages,
//         ],
//         modifiedConfig,
//     );

//     if (response.tool_calls?.[0]?.name === "step_progress_tool") {
//         return new Command({
//             goto: "__end__",
//             update: {
//                 messages: response,
//                 observed_steps: response.tool_calls[0].args.steps,
//             },
//         });
//     }

//     return new Command({ goto: "__end__", update: { messages: response } });
// }
//custom graph mutual
// import { createMiddleware } from "langchain";

// export const observedStepsMiddleware = createMiddleware({
//     name: "AgentState",
//     stateSchema: z.object({
//         observed_steps: z.array(z.string()).default([]), // Array of completed steps
//     }),
// });

// import { copilotkitEmitState } from "@copilotkit/sdk-js/langgraph"; 
// // Inside your custom graph node or a middleware hook that has access to state and config:
// async function chatNode(state: any, config: any) {
//     const steps = [
//         "Analyzing input data...",
//         "Identifying key patterns...",
//         "Generating recommendations...",
//         "Formatting final output...",
//     ];
//     for (const step of steps) {
//         state.observed_steps = [...(state.observed_steps ?? []), step];
//         await copilotkitEmitState(config, state); 
//         await new Promise((resolve) => setTimeout(resolve, 1000));
//     }
// }

//buildin agent -state sharing 
// import { createMiddleware } from "langchain";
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


//writting agent state 
// import { createMiddleware } from "langchain";

// export const languageStateMiddleware = createMiddleware({
//     name: "AgentState",
//     stateSchema: z.object({
//         language: z.enum(["english", "spanish"]).default("english"),
//     }),
// });


//reading state agent
// Define the state as a middleware. The default flows through automatically.
// export const languageStateMiddleware = createMiddleware({
//     name: "AgentState",
//     stateSchema: z.object({
//         language: z.enum(["english", "spanish"]).default("english"),
//     }),
// });



//state rendering
// import { createMiddleware } from "langchain";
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
// import { createMiddleware } from "langchain";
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

const getWeather = tool(
    async ({ location }) => `The weather in ${location} is sunny.`,
    {
        name: "get_weather",
        description: "Get the weather for a given location.",
        schema: z.object({ location: z.string().describe("The location to get the weather for") }),
    }
);

export const agent = createDeepAgent({
    model: "openai:gpt-4o",
    tools: [getWeather],
    middleware: [copilotkitMiddleware],
    systemPrompt: "You are a helpful research assistant.",
});