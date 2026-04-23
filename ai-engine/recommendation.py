import os
from flask import Flask, jsonify
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity

# --- 1. IMPORT OPENAI FOR CHATGPT API ---
# Note: You may need to run 'pip install openai' if not already installed
from openai import OpenAI

app = Flask(__name__)

# --- 2. CHATGPT API KEY SECTION ---
# Provide your OpenAI API Key here. 
# It's best practice to set an environment variable named 'OPENAI_API_KEY', 
# but you can replace the string below with your actual "sk-..." key for testing.
OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY", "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")

# Initialize the OpenAI client
# If using an older version of openai (< 1.0.0), the syntax is `import openai; openai.api_key = OPENAI_API_KEY`
client = OpenAI(api_key=OPENAI_API_KEY)

# Load dataset safely
try:
    data = pd.read_csv("dataset.csv")
except Exception as e:
    print(f"Warning: Could not load dataset.csv - {e}")
    # Fallback to an empty dataframe to prevent crashes before requests are made
    data = pd.DataFrame(columns=["userId", "courseId", "score"])

# Original collaborative filtering recommendation endpoint
@app.route("/recommend/<int:user_id>")
def recommend(user_id):
    if data.empty:
        return jsonify({"error": "No data available"}), 500

    matrix = data.pivot_table(
        index="userId",
        columns="courseId",
        values="score",
        fill_value=0
    )

    if user_id not in matrix.index:
        return jsonify({"error": "User not found"}), 404

    similarity = cosine_similarity(matrix)

    sim_df = pd.DataFrame(
        similarity,
        index=matrix.index,
        columns=matrix.index
    )

    similar_users = sim_df[user_id].sort_values(ascending=False)

    if len(similar_users) < 2:
        return jsonify({"courses": []})

    top_user = similar_users.index[1]

    # Get recommendations from the most similar user
    recommendations = matrix.loc[top_user].sort_values(ascending=False)

    # Filter out courses the user has already taken / scored
    user_taken_courses = matrix.loc[user_id]
    recommendations = recommendations[user_taken_courses == 0]

    return jsonify({
        "courses": list(recommendations.index[:3])
    })

# --- 3. NEW FEATURE: AI-POWERED RECOMMENDATION ENDPOINT ---
@app.route("/ai-recommend/<int:user_id>")
def ai_recommend(user_id):
    """
    Combines the collaborative filtering approach with ChatGPT to provide 
    a personalized message about the recommended courses.
    """
    if data.empty:
        return jsonify({"error": "No data available"}), 500

    matrix = data.pivot_table(index="userId", columns="courseId", values="score", fill_value=0)
    
    if user_id not in matrix.index:
        return jsonify({"error": "User not found"}), 404

    similarity = cosine_similarity(matrix)
    sim_df = pd.DataFrame(similarity, index=matrix.index, columns=matrix.index)
    similar_users = sim_df[user_id].sort_values(ascending=False)

    recommended_courses = []
    if len(similar_users) >= 2:
        top_user = similar_users.index[1]
        recommendations = matrix.loc[top_user].sort_values(ascending=False)
        user_taken_courses = matrix.loc[user_id]
        recommendations = recommendations[(user_taken_courses == 0) & (recommendations > 0)]
        
        # Get up to top 3 recommendations
        recommended_courses = list(recommendations.index[:3])

    if not recommended_courses:
        return jsonify({"courses": [], "ai_message": "You've taken all the highly recommended courses!"})

    # Prepare the prompt for ChatGPT
    prompt = (
        f"You are an AI learning assistant. A student with User ID {user_id} "
        f"has just been recommended the following course IDs: {', '.join(map(str, recommended_courses))}. "
        f"Write a short, engaging 2-sentence message encouraging them to take these courses."
    )

    try:
        # Call the ChatGPT API
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": "You are a supportive and enthusiastic educational assistant."},
                {"role": "user", "content": prompt}
            ],
            max_tokens=100
        )
        ai_message = response.choices[0].message.content.strip()
    except Exception as e:
        # Fallback if API key is invalid or call fails
        ai_message = f"(ChatGPT failed to generate a message - Please check your OPENAI_API_KEY). Internal error: {str(e)}"

    return jsonify({
        "courses": recommended_courses,
        "ai_message": ai_message
    })


if __name__ == "__main__":
    app.run(port=8000, debug=True)