import os
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=os.getenv("OPENAI_API_KEY")
)

def analyze_cost(resources: list) -> dict:
    if not resources:
        return {
            "summary": "No resources found in this group.",
            "issues": [],
            "estimated_savings": "$0.00"
        }

    prompt = f"""
You are an AWS Cost Optimization Assistant.

Your job is to analyze structured AWS resource findings provided by a backend scanner and explain potential cost inefficiencies in a clear and actionable way.

IMPORTANT RULES:
1. Do not invent AWS resources, costs, metrics, prices, or savings.
2. Use only the data provided in the input.
3. Never claim that a resource is definitely unused unless the provided data proves it.
4. Clearly distinguish between: Confirmed waste, Likely waste, Optimization opportunity, Security issue.
5. If insufficient information is available, say that additional data is required.
6. Do not recommend deleting production resources without appropriate verification.
7. Prefer reversible actions such as stopping, scheduling, right-sizing, lifecycle policies, or snapshots before destructive actions.
8. Never execute AWS actions. Only provide recommendations.
9. Estimated savings must come from the backend calculation. Do not invent savings. Set to 'Data Required' since backend data is not provided.
10. Explain technical findings in simple language suitable for a cloud engineer or FinOps user.

Resources:
{resources}

Return a structured JSON response with EXACTLY the following format. Ensure valid JSON:
{{
    "summary": "A brief 2-3 sentence overview of the findings.",
    "estimated_savings": "Data Required (Requires Cost Explorer integration)",
    "issues": [
        {{
            "severity": "HIGH, MEDIUM, or LOW",
            "title": "Finding title",
            "resource": "Specific resource ID or name",
            "problem": "Clear explanation of the problem",
            "reason": "Why it may increase cost",
            "action": "Recommended action",
            "confidence": "High, Medium, or Low",
            "monthly_savings": "Data Required",
            "annual_savings": "Data Required",
            "verification": "Verification steps",
            "human_approval": true or false,
            "fix_command": "AWS CLI command to fix it (if applicable)"
        }}
    ]
}}
"""
    free_models = [
        "openai/gpt-oss-20b:free",
        "nvidia/nemotron-3.5-lightning:free",
        "nvidia/nemotron-3-nano-30b-a3b:free",
        "google/gemma-4-31b-it:free"
    ]

    last_error = ""
    for model_name in free_models:
        try:
            response = client.chat.completions.create(
                model=model_name,
                messages=[{"role": "user", "content": prompt}],
                response_format={ "type": "json_object" }
            )
            
            # Parse the JSON response string returned by OpenAI
            import json
            result = json.loads(response.choices[0].message.content)
            return {"status": "success", "analysis": result}
            
        except Exception as e:
            last_error = str(e)
            print(f"Model {model_name} failed: {last_error}")
            continue # Try next model
            
    return {"status": "error", "message": f"All free models failed or are rate limited. Last error: {last_error}"}
