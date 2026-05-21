"use client";

import { CopilotSidebar } from "@copilotkit/react-core/v2";
import { useDefaultRenderTool } from "@copilotkit/react-core/v2";
import { useInterrupt } from "@copilotkit/react-core/v2"; 
import { useAgent } from "@copilotkit/react-core/v2"; 

export default function Page() {
    useDefaultRenderTool({
        render: ({ name, status, parameters, result }) => (
            <details>
                <summary>
                    {status === "complete" ? `Called ${name}` : `Calling ${name}`}
                </summary>
                <p>Status: {status}</p>
                <p>Args: {JSON.stringify(parameters)}</p>
                <p>Result: {JSON.stringify(result)}</p>
            </details>
        ),
    });
//     useInterrupt({
//     render: ({ event, resolve }) => (
//         <div>
//             <p>{event.value}</p>
//             <form onSubmit={(e) => {
//                 e.preventDefault();
//                 resolve((e.target as HTMLFormElement).response.value);
//             }}>
//                 <input type="text" name="response" placeholder="Enter your response" />
//                 <button type="submit">Submit</button>
//             </form>
//         </div>
//     )
// });

//state rendering
// const { agent } = useAgent({
//     agentId: "sample_agent",
//   });
//   const searches = agent.state.searches as { query: string; done: boolean }[] ?? [];

//state sharing
  //  const { agent } = useAgent({
  //       agentId: "sample_agent",
  //   });
  //   const observedSteps = (agent.state.observed_steps as string[]) ?? [];

  //state writing 
//     const { agent } = useAgent({
//     agentId: "sample_agent",
//   });
//   const language = (agent.state.language as string) ?? "english";

// const toggleLanguage = () => {
//     agent.setState({ language: language === "english" ? "spanish" : "english" }); 
//   };

    return (
        <main>
            <h1>Your App</h1>
  
            <CopilotSidebar />
        </main>
    );
}