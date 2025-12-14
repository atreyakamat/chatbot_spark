const endpointRegistry = [
  {
    id: "generate_resume",
    description: "Generate a resume for the logged-in user. Requires education, skills, and experience.",
    endpoint: "/api/resume/generate",
    method: "POST",
    requiredParams: ["education", "skills", "experience"],
    responseType: "link"
  },
  {
    id: "get_verified_credentials",
    description: "Fetch all verified credentials of the user",
    endpoint: "/api/credentials/verified",
    method: "GET",
    requiredParams: [],
    responseType: "list"
  },
  {
    id: "get_public_profile",
    description: "Get the public profile URL",
    endpoint: "/api/profile/public",
    method: "GET",
    requiredParams: [],
    responseType: "url"
  }
];

module.exports = endpointRegistry;
