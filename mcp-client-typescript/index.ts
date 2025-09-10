import { Anthropic } from "@anthropic-ai/sdk";
import { MessageParam, Tool } from "@anthropic-ai/sdk/resources/messages/messages.mjs";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import readline from "readline/promises";
import dotenv from "dotenv";
dotenv.config();
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
if (!ANTHROPIC_API_KEY) throw new Error("ANTHROPIC_API_KEY is not set");
class MCPClient {
  private mcp: Client;
  private anthropic: Anthropic;
  private transport: StdioClientTransport | null = null;
  private tools: Tool[] = [];
  constructor() {
    this.anthropic = new Anthropic({ apiKey: ANTHROPIC_API_KEY });
    this.mcp = new Client({ name: "mcp-client-cli", version: "1.0.0" });
  }
  async connectToServer(serverScriptPath: string) {
    const isJs = serverScriptPath.endsWith(".js");
    const isPy = serverScriptPath.endsWith(".py");
    if (!isJs && !isPy) throw new Error("Server script must be a .js or .py file");
    const command = isPy ? (process.platform==="win32"?"python":"python3") : process.execPath;
    this.transport = new StdioClientTransport({ command, args: [serverScriptPath] });
    await this.mcp.connect(this.transport);
    const toolsResult = await this.mcp.listTools();
    this.tools = toolsResult.tools.map(t=>({ name:t.name, description:t.description, input_schema:t.inputSchema }));
    console.log("Connected to server with tools:", this.tools.map(t=>t.name));
  }
  async processQuery(query: string) {
    const messages: MessageParam[] = [{ role:"user", content: query }];
    const response = await this.anthropic.messages.create({
      model:"claude-3-5-sonnet-20241022", max_tokens:1000, messages, tools:this.tools
    });
    const finalText: string[] = [];
    for (const content of response.content) {
      if (content.type==="text") finalText.push(content.text);
      else if (content.type==="tool_use") {
        const toolName = content.name;
        const toolArgs = content.input as { [x:string]:unknown }|undefined;
        const result = await this.mcp.callTool({ name: toolName, arguments: toolArgs });
        finalText.push(`[Calling tool ${toolName} with args ${JSON.stringify(toolArgs)}]`);
        messages.push({ role:"user", content:result.content as string });
        const response2 = await this.anthropic.messages.create({
          model:"claude-3-5-sonnet-20241022", max_tokens:1000, messages
        });
        finalText.push(response2.content[0].type==="text"?response2.content[0].text:"");
      }
    }
    return finalText.join("\n");
  }
  async chatLoop() {
    const rl = readline.createInterface({ input:process.stdin, output:process.stdout });
    try {
      console.log("\nMCP Client Started! Type 'quit' to exit.");
      while(true){
        const message = await rl.question("\nQuery: ");
        if(message.toLowerCase()==="quit") break;
        const response = await this.processQuery(message);
        console.log("\n"+response);
      }
    } finally { rl.close(); }
  }
  async cleanup(){ await this.mcp.close(); }
}
async function main(){
  const serverPath = "../mcp-cv-email/packages/mcp-server/src/index.ts";
  const client = new MCPClient();
  try{ await client.connectToServer(serverPath); await client.chatLoop(); }
  finally{ await client.cleanup(); process.exit(0); }
}
main();