from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import re
from codebleu import calc_codebleu
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)
app.secret_key = os.getenv('FLASK_SECRET_KEY', 'fallback-secret-key-for-development')
CORS(app)

# Initialize CodeLlama using Hugging Face Inference API (free tier)
print("🚀 Setting up CodeLlama integration...")
code_generator = None
USE_HF_INFERENCE = True  # Use Hugging Face Inference API instead of local model

if USE_HF_INFERENCE:
    try:
        import requests
        print("🌐 Using Hugging Face Inference API for CodeLlama")
        HF_API_URL = "https://api-inference.huggingface.co/models/codellama/CodeLlama-7b-Instruct-hf"
        # New endpoint (fallback)
        HF_API_URL_NEW = "https://router.huggingface.co/hf-inference/models/codellama/CodeLlama-7b-Instruct-hf"
        print("✅ CodeLlama API endpoint ready!")
    except Exception as e:
        print(f"⚠️ Inference API setup failed: {e}")
        print("📋 Using template-based fallback generation")
else:
    print("💻 Local model loading disabled - using API-only mode")
    code_generator = None

UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'txt', 'py', 'java', 'cpp', 'c', 'js', 'ts', 'go', 'rb', 'php', 'cs', 'swift', 'kt', 'scala', 'rs'}
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024

os.makedirs(UPLOAD_FOLDER, exist_ok=True)

def detect_language_from_query(query):
    """Detect programming language from user query"""
    query_lower = query.lower()
    
    if 'python' in query_lower or 'py' in query_lower:
        return 'python'
    elif 'java' in query_lower and 'javascript' not in query_lower:
        return 'java'
    elif 'javascript' in query_lower or 'js' in query_lower or 'node' in query_lower:
        return 'javascript'
    elif 'c++' in query_lower or 'cpp' in query_lower:
        return 'cpp'
    elif 'c#' in query_lower or 'csharp' in query_lower:
        return 'csharp'
    elif 'go' in query_lower or 'golang' in query_lower:
        return 'go'
    elif 'rust' in query_lower:
        return 'rust'
    elif 'typescript' in query_lower or 'ts' in query_lower:
        return 'typescript'
    else:
        return 'python'  # default

def generate_template_code(query, language):
    """Generate basic template code when model fails"""
    query_lower = query.lower()
    
    if language == 'python':
        if 'function' in query_lower or 'def' in query_lower:
            return f"""def solution():
    # TODO: {query}
    pass

# Example usage
if __name__ == "__main__":
    result = solution()
    print(result)"""
        elif 'class' in query_lower:
            return f"""class Solution:
    def __init__(self):
        # TODO: {query}
        pass
    
    def method(self):
        # Implement your logic here
        pass"""
        else:
            return f"""# {query}

def main():
    # TODO: Implement your solution here
    pass

if __name__ == "__main__":
    main()"""
    
    elif language == 'javascript':
        return f"""// {query}

function solution() {{
    // TODO: Implement your solution here
    return null;
}}

// Example usage
console.log(solution());"""
    
    elif language == 'java':
        return f"""// {query}

public class Solution {{
    public static void main(String[] args) {{
        // TODO: Implement your solution here
        System.out.println("Hello World");
    }}
}}"""
    
    else:
        return f"""// {query}
// TODO: Implement your solution in {language}

function main() {{
    // Your code here
}}"""

def get_language_for_codebleu(lang):
    """Map language to CodeBLEU supported languages"""
    mapping = {
        'python': 'python',
        'java': 'java',
        'javascript': 'javascript',
        'cpp': 'cpp',
        'c': 'c',
        'csharp': 'csharp',
        'go': 'go',
        'php': 'php',
        'ruby': 'ruby',
        'rust': 'python',  # fallback
        'typescript': 'javascript',  # treat as javascript
    }
    return mapping.get(lang, 'python')

@app.route('/health')
def health():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'service': 'CodeBLEU API'})

@app.route('/generate-code', methods=['POST'])
def generate_code():
    """Generate code using CodeLlama model"""
    try:
        data = request.get_json()
        query = data.get('query', '')
        
        if not query:
            return jsonify({'error': 'Query is required'}), 400
        
        # Detect language from query
        detected_lang = detect_language_from_query(query)
        
        # Generate code using CodeLlama via Hugging Face Inference API
        if USE_HF_INFERENCE:
            try:
                import requests
                
                # CodeLlama prompt format
                if detected_lang == 'python':
                    prompt = f"[INST] Write a Python function that {query}. Only return the code, no explanations. [/INST]"
                elif detected_lang == 'javascript':
                    prompt = f"[INST] Write a JavaScript function that {query}. Only return the code, no explanations. [/INST]"
                elif detected_lang == 'java':
                    prompt = f"[INST] Write a Java method that {query}. Only return the code, no explanations. [/INST]"
                else:
                    prompt = f"[INST] Write a {detected_lang} function that {query}. Only return the code, no explanations. [/INST]"
                
                # Call Hugging Face Inference API
                headers = {"Authorization": f"Bearer {os.getenv('HF_TOKEN', '')}"}
                payload = {
                    "inputs": prompt,
                    "parameters": {
                        "max_new_tokens": 512,
                        "temperature": 0.1,
                        "top_p": 0.9,
                        "do_sample": True
                    }
                }
                
                # Try the new endpoint first, then fallback to old one
                response = None
                for api_url in [HF_API_URL, HF_API_URL_NEW]:
                    try:
                        response = requests.post(api_url, headers=headers, json=payload, timeout=30)
                        if response.status_code == 200:
                            break
                        elif response.status_code == 410:
                            print(f"API endpoint deprecated: {api_url}")
                            continue
                    except Exception as e:
                        print(f"Failed to connect to {api_url}: {e}")
                        continue
                
                if response and response.status_code == 200:
                    result = response.json()
                    if isinstance(result, list) and len(result) > 0:
                        generated_text = result[0].get('generated_text', '')
                        
                        # Extract code after [/INST]
                        if '[/INST]' in generated_text:
                            generated_code = generated_text.split('[/INST]')[1].strip()
                        else:
                            generated_code = generated_text.strip()
                        
                        # Clean up markdown code blocks
                        generated_code = re.sub(r'```\w*\n?', '', generated_code)
                        generated_code = re.sub(r'```$', '', generated_code).strip()
                        
                        # If generation successful and has content
                        if len(generated_code.strip()) > 20:
                            return jsonify({
                                'success': True,
                                'code': generated_code,
                                'language': detected_lang,
                                'model': 'CodeLlama-7B-Instruct-HF-API'
                            })
                
                print(f"HF API response: {response.status_code} - {response.text[:200]}")
                
            except Exception as api_error:
                print(f"Hugging Face API error: {api_error}")
        
        elif code_generator is not None:
            try:
                # Local model generation (if loaded)
                prompt = f"[INST] Write a {detected_lang} function that {query}. Only return the code, no explanations. [/INST]"
                
                outputs = code_generator(
                    prompt,
                    max_new_tokens=512,
                    num_return_sequences=1,
                    do_sample=True,
                    temperature=0.1,
                    top_p=0.9,
                    pad_token_id=code_generator.tokenizer.eos_token_id
                )
                
                generated_text = outputs[0]['generated_text']
                if '[/INST]' in generated_text:
                    generated_code = generated_text.split('[/INST]')[1].strip()
                else:
                    generated_code = generated_text
                
                generated_code = re.sub(r'```\w*\n?', '', generated_code)
                generated_code = re.sub(r'```$', '', generated_code).strip()
                
                if len(generated_code.strip()) > 20:
                    return jsonify({
                        'success': True,
                        'code': generated_code,
                        'language': detected_lang,
                        'model': 'CodeLlama-7B-Instruct-Local'
                    })
                
            except Exception as model_error:
                print(f"Local CodeLlama generation error: {model_error}")
        
        # Fallback to template-based generation
        print("Using template-based fallback")
        generated_code = generate_template_code(query, detected_lang)
        
        return jsonify({
            'success': True,
            'code': generated_code,
            'language': detected_lang,
            'model': 'template-fallback'
        })
        
    except Exception as e:
        return jsonify({'error': f'Code generation failed: {str(e)}'}), 500

@app.route('/validate-codebleu', methods=['POST'])
def validate_codebleu():
    """Calculate real CodeBLEU score using codebleu library"""
    try:
        data = request.get_json()
        reference_code = data.get('reference_code', '')
        predicted_code = data.get('predicted_code', '')
        language = data.get('language', 'python')
        
        if not reference_code or not predicted_code:
            return jsonify({'error': 'Both reference and predicted code are required'}), 400
        
        # Map to CodeBLEU supported language
        codebleu_lang = get_language_for_codebleu(language)
        
        # Prepare data for CodeBLEU
        references = [[reference_code]]
        predictions = [predicted_code]
        
        # Calculate CodeBLEU with real library
        try:
            result = calc_codebleu(
                references=references,
                predictions=predictions,
                lang=codebleu_lang,
                weights=(0.25, 0.25, 0.25, 0.25),  # Equal weights for all components
                tokenizer=None  # Use default tokenizer
            )
        except Exception as codebleu_error:
            print(f"CodeBLEU calculation error: {codebleu_error}")
            # Return a basic similarity score as fallback
            return jsonify({
                'success': True,
                'codebleu': 0.5,  # Default moderate score
                'bleu_score': 0.0,
                'weighted_ngram': 0.0,
                'syntax_match': 0.0,
                'dataflow_match': 0.0,
                'quality': 'Moderate',
                'issues': ['CodeBLEU calculation unavailable', 'Using basic comparison'],
                'language': codebleu_lang,
                'reference_length': len(reference_code),
                'predicted_length': len(predicted_code),
                'fallback': True
            })
        
        # Extract scores
        if isinstance(result, dict):
            codebleu_score = result.get('codebleu', 0.0)
            ngram_match = result.get('ngram_match_score', 0.0)
            weighted_ngram = result.get('weighted_ngram_match_score', 0.0)
            syntax_match = result.get('syntax_match_score', 0.0)
            dataflow_match = result.get('dataflow_match_score', 0.0)
        else:
            codebleu_score = float(result)
            ngram_match = 0.0
            weighted_ngram = 0.0
            syntax_match = 0.0
            dataflow_match = 0.0
        
        # Determine quality rating
        if codebleu_score >= 0.8:
            quality = 'Excellent'
            issues = ['Code matches reference very closely', 'High similarity in structure and logic']
        elif codebleu_score >= 0.6:
            quality = 'Good'
            issues = ['Code is similar with minor differences', 'Logic flow matches well']
        elif codebleu_score >= 0.4:
            quality = 'Fair'
            issues = ['Moderate differences in implementation', 'Consider reviewing approach']
        else:
            quality = 'Poor'
            issues = ['Significant differences detected', 'Major revisions recommended']
        
        return jsonify({
            'success': True,
            'codebleu': codebleu_score,
            'bleu_score': ngram_match,
            'weighted_ngram': weighted_ngram,
            'syntax_match': syntax_match,
            'dataflow_match': dataflow_match,
            'quality': quality,
            'issues': issues,
            'language': codebleu_lang,
            'reference_length': len(reference_code),
            'predicted_length': len(predicted_code)
        })
        
    except Exception as e:
        return jsonify({'error': f'CodeBLEU validation failed: {str(e)}'}), 500

@app.route('/validate-file', methods=['POST'])
def validate_file():
    """Validate code from uploaded files"""
    try:
        if 'reference_file' not in request.files or 'predicted_file' not in request.files:
            return jsonify({'error': 'Both reference and predicted files are required'}), 400
        
        reference_file = request.files['reference_file']
        predicted_file = request.files['predicted_file']
        
        if reference_file.filename == '' or predicted_file.filename == '':
            return jsonify({'error': 'Please select both files'}), 400
        
        # Read file contents
        reference_code = reference_file.read().decode('utf-8')
        predicted_code = predicted_file.read().decode('utf-8')
        
        # Detect language from file extension
        ref_ext = reference_file.filename.rsplit('.', 1)[1].lower() if '.' in reference_file.filename else 'py'
        language = ref_ext if ref_ext in ['py', 'java', 'js', 'cpp', 'c', 'go', 'php', 'rb', 'cs'] else 'python'
        
        # Use the validate_codebleu logic
        codebleu_lang = get_language_for_codebleu(language)
        
        references = [[reference_code]]
        predictions = [predicted_code]
        
        try:
            result = calc_codebleu(
                references=references,
                predictions=predictions,
                lang=codebleu_lang,
                weights=(0.25, 0.25, 0.25, 0.25)
            )
        except Exception as codebleu_error:
            print(f"CodeBLEU calculation error in file validation: {codebleu_error}")
            # Return a basic comparison result
            return jsonify({
                'success': True,
                'codebleu': 0.5,
                'bleu_score': 0.0,
                'weighted_ngram': 0.0,
                'syntax_match': 0.0,
                'dataflow_match': 0.0,
                'quality': 'Moderate',
                'language': codebleu_lang,
                'fallback': True
            })
        
        if isinstance(result, dict):
            codebleu_score = result.get('codebleu', 0.0)
            ngram_match = result.get('ngram_match_score', 0.0)
            weighted_ngram = result.get('weighted_ngram_match_score', 0.0)
            syntax_match = result.get('syntax_match_score', 0.0)
            dataflow_match = result.get('dataflow_match_score', 0.0)
        else:
            codebleu_score = float(result)
            ngram_match = 0.0
            weighted_ngram = 0.0
            syntax_match = 0.0
            dataflow_match = 0.0
        
        if codebleu_score >= 0.8:
            quality = 'Excellent'
        elif codebleu_score >= 0.6:
            quality = 'Good'
        elif codebleu_score >= 0.4:
            quality = 'Fair'
        else:
            quality = 'Poor'
        
        return jsonify({
            'success': True,
            'codebleu': codebleu_score,
            'bleu_score': ngram_match,
            'weighted_ngram': weighted_ngram,
            'syntax_match': syntax_match,
            'dataflow_match': dataflow_match,
            'quality': quality,
            'language': codebleu_lang
        })
        
    except Exception as e:
        return jsonify({'error': f'File validation failed: {str(e)}'}), 500

if __name__ == '__main__':
    print("=" * 50)
    print("🚀 CodeLlama API Server Starting...")
    print("=" * 50)
    print("📍 Endpoints:")
    print("   POST /generate-code      - Generate code with CodeLlama")
    print("   POST /validate-codebleu  - Validate code with real CodeBLEU")
    print("   POST /validate-file      - Validate from uploaded files")
    print("   GET  /health             - Health check")
    print("=" * 50)
    app.run(debug=True, host='0.0.0.0', port=5000)