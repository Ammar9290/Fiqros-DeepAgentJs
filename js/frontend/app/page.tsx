"use client";

import { CopilotSidebar } from "@copilotkit/react-core/v2";
import { useDefaultRenderTool } from "@copilotkit/react-core/v2";
import { useInterrupt } from "@copilotkit/react-core/v2"; 
import { useAgent } from "@copilotkit/react-core/v2"; 
import { useComponent } from "@copilotkit/react-core/v2"; 
import { z } from "zod";
import { useHumanInTheLoop } from "@copilotkit/react-core/v2"
import { useFrontendTool } from "@copilotkit/react-core/v2"
import { useA2UIProgress } from "@/app/use-a2ui-progress";

const weatherSchema = z.object({
  city: z.string().describe("City name"),
  temperature: z.number().describe("Temperature in Fahrenheit"),
  condition: z.string().describe("Weather condition"),
});
function WeatherCard({ city, temperature, condition }: z.infer<typeof weatherSchema>) {
  return (
    <div className="rounded-lg border p-4">
      <h3 className="font-semibold">{city}</h3>
      <p className="text-2xl">{temperature}°F</p>
      <p className="text-sm text-gray-500">{condition}</p>
    </div>
  );
}
export default function Page() {
    useComponent({
    name: "showWeather",
    description: "Display a weather card for a city.",
    parameters: weatherSchema,
    render: WeatherCard,
  });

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

//human in the loop
 useHumanInTheLoop({
    name: "humanApprovedCommand",
    description: "Ask human for approval to run a command.",
    parameters: z.object({
      command: z.string().describe("The command to run"),
    }),
    render: ({ args, respond, status }) => {
      if (status !== "executing") return <></>;
      return (
        <div>
          <pre>{args.command}</pre>
          <button onClick={() => respond?.(`Command is APPROVED`)}>Approve</button>
          <button onClick={() => respond?.(`Command is DENIED`)}>Deny</button>
        </div>
      );
    },
  });

useFrontendTool({
    name: "sayHello",
    description: "Say hello to the user",
    parameters: z.object({
      name: z.string().describe("The name of the user to say hello to"),
    }),
    handler: async ({ name }) => {
      alert(`Hello, ${name}!`);
      return `Said hello to ${name}!`;
    },
  });

    // useInterrupt({
    // render: ({ event, resolve }) => (
    //     <div>
    //         <p>{event.value}</p>
    //         <form onSubmit={(e) => {
    //             e.preventDefault();
    //             resolve((e.target as HTMLFormElement).response.value);
    //         }}>
    //             <input type="text" name="response" placeholder="Enter your response" />
    //             <button type="submit">Submit</button>
    //         </form>
    //     </div>
    // )
// });

//state rendering
// const { agent } = useAgent({
//     agentId: "sample_agent",
//   });
//   const searches = agent.state.searches as { query: string; done: boolean }[] ?? [];


  //state writing 
//     const { agent } = useAgent({
//     agentId: "sample_agent",
//   });
//   const language = (agent.state.language as string) ?? "english";

// const toggleLanguage = () => {
//     agent.setState({ language: language === "english" ? "spanish" : "english" }); 
//   };

//state streaming
 const { agent } = useAgent({
        agentId: "sample_agent",
    });
    const observedSteps = (agent.state.observed_steps as string[]) ?? [];


useA2UIProgress();

    return (
        <main>
            <h1>Your App</h1>

   {/* statestreaming */}
   <h1>Agent Progress</h1>
            {observedSteps.length > 0 && (
                <div>
                    <h3>Steps:</h3>
                    <ul>
                        {observedSteps.map((step, i) => (
                            <li key={i}>{step}</li>
                        ))}
                    </ul>
                </div>
            )}


            
             {/* statesharing */}
  {/* <p>Language: {language}</p>
  <button onClick={toggleLanguage}>Toggle Language</button>
     
     */}
              {/* state rendering */}
             {/* {searches.map((search, index) => (
        <div key={index}>
          {search.done ? "✅" : "⏳"} {search.query}
        </div>
      ))} */}
            <CopilotSidebar />
        </main>
    );
}