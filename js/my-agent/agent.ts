import { createDeepAgent } from "deepagents";
import { copilotkitMiddleware } from "@copilotkit/sdk-js/langgraph";
import { tool } from "langchain";
import { z } from "zod";
import { copilotkitCustomizeConfig } from "@copilotkit/sdk-js/langgraph"; 
import { ChatOpenAI } from "@langchain/openai";
import { SystemMessage } from "@langchain/core/messages";
import { Command } from "@langchain/langgraph";
import { createMiddleware } from "langchain";


// custom graph tool base
// import { randomUUID } from "node:crypto"; 
// import type { RunnableConfig } from "@langchain/core/runnables";
// import type { ToolRunnableConfig } from "@langchain/core/tools";
// import { ToolNode } from "@langchain/langgraph/prebuilt";
// import type { AIMessage } from "@langchain/core/messages";
// import {  ToolMessage } from "@langchain/core/messages"; 
// import {
//   Annotation,
//   MemorySaver,
//   START,
//   StateGraph,
// } from "@langchain/langgraph";
// import {
//   convertActionsToDynamicStructuredTools,
//   CopilotKitStateAnnotation,
// } from "@copilotkit/sdk-js/langgraph";

// // 1. Define shared state with CopilotKit annotations
// const AgentStateAnnotation = Annotation.Root({
//   ...CopilotKitStateAnnotation.spec,
//   // FIX: Annotation<T> must be called with a reducer/default config,
//   // not referenced as a bare type
//   observed_steps: Annotation<string[]>({
//     value: (_, y) => y,
//     default: () => [],
//   }),
// });

// type AgentState = typeof AgentStateAnnotation.State;

// // 2. Define the tool with proper ToolMessage handling
// const stepProgressTool = tool(
//   async ({ steps }, config: ToolRunnableConfig) => {
//     const toolCallId = config.toolCall?.id;
//     if (typeof toolCallId !== "string" || toolCallId.length === 0) {
//       throw new Error(
//         "step_progress_tool: missing tool_call_id — tool was invoked outside a " +
//           "ToolNode context. Refusing to emit a ToolMessage with an empty " +
//           "tool_call_id (OpenAI rejects those)."
//       );
//     }

//     return new Command({
//       update: {
//         observed_steps: steps,
//         messages: [
//           new ToolMessage({
//             content: "Steps recorded to shared state.",
//             name: "step_progress_tool",
//             id: randomUUID(),
//             tool_call_id: toolCallId,
//           }),
//         ],
//       },
//     });
//   },
//   {
//     name: "step_progress_tool",
//     description: "Reports the current steps being executed",
//     schema: z.object({ steps: z.array(z.string()) }),
//   }
// );

// const tools = [stepProgressTool];

// // 3. Define the chat node
// async function chatNode(state: AgentState, config: RunnableConfig) {
//   // FIX: "gpt-5.4" is not a valid OpenAI model id
//   const model = new ChatOpenAI({
//     model: "gpt-4o",
//     modelKwargs: { parallel_tool_calls: false },
//   });

//   const modelWithTools = model.bindTools!([
//     ...convertActionsToDynamicStructuredTools(state.copilotkit?.actions ?? []),
//     ...tools,
//   ]);

//   // Configure CopilotKit to stream tool arguments into state
//   const streamingConfig = copilotkitCustomizeConfig(config, {
//     emitIntermediateState: [
//       {
//         stateKey: "observed_steps",
//         tool: "step_progress_tool",
//         toolArgument: "steps",
//       },
//     ],
//   });

//   // FIX: system prompt now distinguishes "before tool result" vs "after tool
//   // result" so the model doesn't loop forever calling step_progress_tool
//   // instead of producing a final answer.
//   const alreadyReportedSteps = state.messages.some(
//     (m: any) => m.name === "step_progress_tool" || m._getType?.() === "tool"
//   );

//   const systemPrompt = alreadyReportedSteps
//     ? "You have already reported your steps via step_progress_tool. " +
//       "Do not call step_progress_tool again. Now give the user a final, " +
//       "direct answer summarizing what was done."
//     : "You are a task performer. Before answering, call step_progress_tool " +
//       "exactly once with the list of steps you are about to (pretend to) " +
//       "perform. After that call returns, you will be asked to give the " +
//       "final answer.";

//   const response = await modelWithTools.invoke(
//     [new SystemMessage(systemPrompt), ...state.messages],
//     streamingConfig
//   );

//   // FIX: response is a single AIMessage, must be wrapped in an array to
//   // match the messages reducer's expected shape
//   return { messages: [response] };
// }

// // 4. Define routing logic
// function shouldContinue({ messages, copilotkit }: AgentState) {
//   const lastMessage = messages[messages.length - 1] as AIMessage;

//   if (lastMessage.tool_calls?.length) {
//     const actions = copilotkit?.actions;
//     const hasBackendToolCall = lastMessage.tool_calls.some((toolCall) => {
//       return !actions || actions.every((action) => action.name !== toolCall.name);
//     });

//     if (hasBackendToolCall) {
//       return "tool_node";
//     }
//   }

//   return "__end__";
// }

// // 5. Compile the graph
// const workflow = new StateGraph(AgentStateAnnotation)
//   .addNode("chat_node", chatNode)
//   .addNode("tool_node", new ToolNode(tools))
//   .addEdge(START, "chat_node")
//   .addEdge("tool_node", "chat_node")
//   .addConditionalEdges("chat_node", shouldContinue as any);

// const memory = new MemorySaver();

// export const agent = workflow.compile({
//   checkpointer: memory,
// });

// //custom graph mutual
// import { copilotkitEmitState } from "@copilotkit/sdk-js/langgraph";
// import { CopilotKitStateAnnotation } from "@copilotkit/sdk-js/langgraph";
// import type { RunnableConfig } from "@langchain/core/runnables";
// import { Annotation, StateGraph, START, END, MemorySaver } from "@langchain/langgraph";

// // Define your custom state by combining CopilotKitStateAnnotation with your fields
// const AgentStateAnnotation = Annotation.Root({
//   ...CopilotKitStateAnnotation.spec,
//   observed_steps: Annotation<string[]>({ default: () => [] }), // Array of completed steps
// });
// export type AgentState = typeof AgentStateAnnotation.State;

// // Define your custom graph node
// async function chatNode(state: AgentState, config: RunnableConfig) {
//   const model = new ChatOpenAI({ model: "gpt-4o-mini" });

//   const steps = [
//     "Analyzing input data...",
//     "Identifying key patterns...",
//     "Generating recommendations...",
//     "Formatting final output...",
//   ];

//   // FIX: avoid mutating the `state` parameter directly — track updates in a
//   // local variable and pass a fresh object into copilotkitEmitState instead.
//   let observedSteps = state.observed_steps ?? [];

//   for (const step of steps) {
//     observedSteps = [...observedSteps, step];
//     try {
//       // FIX: wrapped in try/catch so a dropped connection on one emit
//       // doesn't silently kill visibility for the rest of the run without
//       // at least being logged.
//       await copilotkitEmitState(config, { ...state, observed_steps: observedSteps });
//     } catch (err) {
//       console.error("Failed to emit intermediate state:", err);
//     }
//     await new Promise((resolve) => setTimeout(resolve, 1000));
//   }

//   // Call the model and return the response
//   const response = await model.invoke(
//     [new SystemMessage("You are a helpful assistant."), ...(state.messages ?? [])],
//     config
//   );

//   return {
//     messages: [response],
//     observed_steps: observedSteps, // Persist the final state
//   };
// }

// // Create and compile the graph
// const workflow = new StateGraph(AgentStateAnnotation)
//   .addNode("chat_node", chatNode)
//   .addEdge(START, "chat_node")
//   .addEdge("chat_node", END);

// // Compile the graph with a checkpointer for persistence
// const memory = new MemorySaver();
// export const agent = workflow.compile({
//   checkpointer: memory,
// });


//buildin agent -state sharing 

// import {  zodState } from "@copilotkit/sdk-js/langgraph"; // FIX: missing zodState import
// import { stateStreamingMiddleware, stateItem } from "@copilotkit/sdk-js/langgraph-middlewares";


// // FIX: observed_steps must be wrapped in zodState(...) to be registered as a
// // CopilotKit-shared state channel — without it, the field is just a plain
// // internal schema entry and StateStreamingMiddleware has nothing to sync to
// // the frontend.
// export const observedStepsMiddleware = createMiddleware({
//     name: "AgentState",
//     stateSchema: z.object({
//         observed_steps: zodState(z.array(z.string()).default([])),
//     }),
// });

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

export const agent = createDeepAgent({
    model: "openai:gpt-4o",
    tools: [getWeather],
    middleware: [copilotkitMiddleware
    ],
    systemPrompt: "You are a helpful research assistant.",
});


