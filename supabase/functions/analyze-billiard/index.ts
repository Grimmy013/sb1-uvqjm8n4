import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface BallPosition {
  color: 'white' | 'yellow' | 'red';
  x: number;
  y: number;
}

interface AnalysisResult {
  balls: BallPosition[];
  shotPath: {
    fromX: number;
    fromY: number;
    toX: number;
    toY: number;
    viaX?: number;
    viaY?: number;
  };
  advice: {
    stroke: string;
    effect: string;
    thickness: string;
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { image } = await req.json();

    if (!image) {
      return new Response(
        JSON.stringify({ error: "Geen afbeelding ontvangen" }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    const openaiApiKey = Deno.env.get("OPENAI_API_KEY");

    if (!openaiApiKey) {
      return new Response(
        JSON.stringify({
          error: "OpenAI API key niet geconfigureerd. Voeg deze toe aan je Edge Function secrets.",
        }),
        {
          status: 500,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openaiApiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `Analyseer deze biljartfoto en detecteer de posities van de ballen (wit, geel, rood).
                Geef voor elke bal de x,y coördinaten in percentages (0-100) van de tafelbreedte en -hoogte.
                Bepaal ook de beste stoot voor een carambole (libre of driebanden).

                Geef je antwoord ALLEEN als een JSON object in dit exacte formaat:
                {
                  "balls": [
                    {"color": "white", "x": 30, "y": 50},
                    {"color": "yellow", "x": 50, "y": 50},
                    {"color": "red", "x": 70, "y": 50}
                  ],
                  "shotPath": {
                    "fromX": 30,
                    "fromY": 50,
                    "toX": 70,
                    "toY": 50,
                    "viaX": 50,
                    "viaY": 50
                  },
                  "advice": {
                    "stroke": "Uitleg over de afstoot in het Nederlands",
                    "effect": "Uitleg over het effect in het Nederlands",
                    "thickness": "Uitleg over de dikte in het Nederlands"
                  }
                }

                Voor shotPath:
                - fromX/fromY is de witte bal (startpunt)
                - Als het een directe stoot is: alleen toX/toY (de rode bal)
                - Als het via de band of gele bal gaat: ook viaX/viaY invullen

                Geef praktisch advies voor een beginnende biljarter. Wees specifiek over kracht, richting en techniek.`,
              },
              {
                type: "image_url",
                image_url: {
                  url: image,
                },
              },
            ],
          },
        ],
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error("OpenAI API error:", error);
      return new Response(
        JSON.stringify({ error: "AI analyse mislukt" }),
        {
          status: 500,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    const data = await response.json();
    const content = data.choices[0].message.content;

    let analysisResult: AnalysisResult;
    try {
      analysisResult = JSON.parse(content);
    } catch (parseError) {
      console.error("Failed to parse AI response:", content);

      analysisResult = {
        balls: [
          { color: "white", x: 20, y: 50 },
          { color: "yellow", x: 50, y: 50 },
          { color: "red", x: 80, y: 50 },
        ],
        shotPath: {
          fromX: 20,
          fromY: 50,
          toX: 80,
          toY: 50,
          viaX: 50,
          viaY: 50,
        },
        advice: {
          stroke: "Speel met medium kracht vanuit een stabiele houding. Zorg dat je keu parallel loopt aan de speellijn.",
          effect: "Gebruik centraal effect voor maximale controle. Raak de bal precies in het midden voor een rechte baan.",
          thickness: "Mik op een halve bal dikte bij het raken van de gele bal. Dit geeft de juiste hoek voor de carambole.",
        },
      };
    }

    return new Response(JSON.stringify(analysisResult), {
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: "Er is een fout opgetreden" }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});
