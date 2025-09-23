const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://backendcou-3.onrender.com";

export const api = {
  // Student APIs
  async createStudentProfile(profileData) {
    try {
      console.log("Creating student profile with data:", profileData);
      if (!profileData.user_id) {
        console.error("Missing user_id in profileData");
        throw new Error("User ID is required");
      }

      // Format the request body to match the database schema
      const requestData = {
        user_id: String(profileData.user_id),
        category: String(profileData.category || "IT"),
        years_experience: String(profileData.experience),
        role_name: String(profileData.current_role),
        purpose: String(profileData.purpose),
        coding_preference: String(profileData.coding_preference),
      };

      console.log("Formatted request data:", requestData);

      const response = await fetch(`${API_URL}/api/students/profile`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        credentials: "include",
        body: JSON.stringify(requestData),
      });

      let responseData;
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.indexOf("application/json") !== -1) {
        responseData = await response.json().catch(() => ({}));
      } else {
        const text = await response.text();
        console.log("Raw response text:", text);
        try {
          responseData = JSON.parse(text);
        } catch (e) {
          responseData = { detail: text || "Unknown error occurred" };
        }
      }

      console.log("Response status:", response.status);
      console.log(
        "Response headers:",
        Object.fromEntries(response.headers.entries())
      );
      console.log("Student profile response:", responseData);

      if (!response.ok) {
        let errorMessage;
        if (Array.isArray(responseData)) {
          errorMessage = responseData
            .map((err) => {
              if (typeof err === "object" && err !== null) {
                // Format validation errors nicely
                if (err.type === "missing") {
                  return `Missing required field: ${
                    err.loc[err.loc.length - 1]
                  }`;
                }
                if (err.type === "value_error") {
                  return `Invalid value for ${err.loc[err.loc.length - 1]}: ${
                    err.msg
                  }`;
                }
              }
              return String(err);
            })
            .filter(Boolean)
            .join("; ");
        } else if (typeof responseData === "object" && responseData !== null) {
          errorMessage =
            responseData.detail ||
            responseData.message ||
            "Failed to create profile";
        } else {
          errorMessage = String(responseData || "Unknown error occurred");
        }
        console.error("Error response:", errorMessage);
        throw new Error(errorMessage);
      }

      return responseData;
    } catch (error) {
      console.error("Error in createStudentProfile:", error);
      console.error("Error stack:", error.stack);
      throw error;
    }
  },

  async updateStudentPreferences(profileId, preferences) {
    try {
      console.log("Updating student preferences:", { profileId, preferences });
      if (!profileId) {
        throw new Error("Profile ID is required");
      }

      const response = await fetch(
        `${API_URL}/api/students/${profileId}/preferences`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          credentials: "include",
          body: JSON.stringify(preferences),
        }
      );

      let responseData;
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.indexOf("application/json") !== -1) {
        responseData = await response.json().catch(() => ({}));
      } else {
        const text = await response.text();
        console.log("Raw response text:", text);
        try {
          responseData = JSON.parse(text);
        } catch (e) {
          responseData = { detail: text || "Unknown error occurred" };
        }
      }

      console.log("Response status:", response.status);
      console.log(
        "Response headers:",
        Object.fromEntries(response.headers.entries())
      );
      console.log("Student preferences response:", responseData);

      if (!response.ok) {
        const error =
          responseData.detail ||
          responseData.message ||
          "Failed to update preferences";
        console.error("Error response:", error);
        throw new Error(error);
      }

      return responseData;
    } catch (error) {
      console.error("Error updating student preferences:", error);
      throw error;
    }
  },

  async updateStudentFinancial(profileId, preferences) {
    try {
      const response = await fetch(
        `${API_URL}/api/students/${profileId}/financial`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          credentials: "include",
          body: JSON.stringify(preferences),
        }
      );

      const responseData = await response.json();
      console.log("Student financial response:", responseData);

      if (!response.ok) {
        throw new Error(
          responseData.detail ||
            responseData.message ||
            "Failed to update financial info"
        );
      }

      return responseData;
    } catch (error) {
      console.error("Error updating student financial:", error);
      throw error;
    }
  },

  // Learner APIs
  async createLearnerPreferences(data) {
    try {
      console.log("Sending learner preferences with user ID:", data.user_id);
      if (!data.user_id) {
        throw new Error("User ID is required");
      }

      // Ensure user_id is a string and data is properly formatted
      const requestData = {
        ...data,
        user_id: String(data.user_id),
        years_experience: String(data.years_experience),
        role_name: String(data.role_name),
        purpose: String(data.purpose),
        coding_preference: String(data.coding_preference),
      };

      console.log("Formatted request data:", requestData);

      const response = await fetch(`${API_URL}/api/students/profile`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        credentials: "include",
        body: JSON.stringify(requestData),
      });

      let responseData;
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.indexOf("application/json") !== -1) {
        responseData = await response.json().catch(() => ({}));
      } else {
        const text = await response.text();
        console.log("Raw response text:", text);
        try {
          responseData = JSON.parse(text);
        } catch (e) {
          responseData = { detail: text || "Unknown error occurred" };
        }
      }

      console.log("Response status:", response.status);
      console.log(
        "Response headers:",
        Object.fromEntries(response.headers.entries())
      );
      console.log("Learner preferences response:", responseData);

      if (!response.ok) {
        const error =
          responseData.detail ||
          responseData.message ||
          "Failed to save preferences";
        console.error("Error response:", error);
        throw new Error(error);
      }

      if (!responseData.id) {
        console.error("Missing ID in response:", responseData);
        throw new Error("Invalid response from server - missing preference ID");
      }

      return responseData;
    } catch (error) {
      console.error("Error saving learner preferences:", error);
      throw error;
    }
  },

  async createLearnerTargetRole(data) {
    try {
      console.log("Sending learner target role:", data);

      // Validate required fields
      if (!data.learner_preference_id) {
        throw new Error("Learner preference ID is required");
      }
      if (!data.target_role) {
        throw new Error("Target role is required");
      }

      // Format the request body to exactly match the server requirements
      const requestBody = {
        learner_preference_id: data.learner_preference_id, // Include in body as required by server
        target_role: String(data.target_role).trim(),
        is_guided_path: data.is_guided_path === true,
        selected_skills: Array.isArray(data.selected_skills) // Keep as array, don't stringify
          ? data.selected_skills
              .map((skill) => String(skill).trim())
              .filter(Boolean)
          : [],
      };

      console.log("Formatted request body:", requestBody);

      const response = await fetch(
        `${API_URL}/api/students/${data.learner_preference_id}/target-role`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          credentials: "include",
          body: JSON.stringify(requestBody),
        }
      );

      let responseData;
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.indexOf("application/json") !== -1) {
        responseData = await response.json().catch(() => ({}));
      } else {
        const text = await response.text();
        console.log("Raw response text:", text);
        try {
          responseData = JSON.parse(text);
        } catch (e) {
          responseData = { detail: text || "Unknown error occurred" };
        }
      }

      console.log("Response status:", response.status);
      console.log(
        "Response headers:",
        Object.fromEntries(response.headers.entries())
      );
      console.log("Learner target role response:", responseData);

      if (!response.ok) {
        let errorMessage;
        if (Array.isArray(responseData)) {
          errorMessage = responseData
            .map((err) => {
              if (typeof err === "object" && err !== null) {
                // Format validation errors nicely
                if (err.type === "missing") {
                  return `Missing required field: ${
                    err.loc[err.loc.length - 1]
                  }`;
                }
                if (err.type === "list_type") {
                  return `Invalid format for ${
                    err.loc[err.loc.length - 1]
                  }: should be a list`;
                }
                return err.msg || JSON.stringify(err);
              }
              return String(err);
            })
            .filter(Boolean)
            .join("; ");
        } else if (typeof responseData === "object" && responseData !== null) {
          errorMessage = Object.entries(responseData)
            .map(([key, value]) => {
              if (typeof value === "object") {
                return `${key}: ${JSON.stringify(value)}`;
              }
              return `${key}: ${value}`;
            })
            .filter((msg) => msg && !msg.includes("[object Object]"))
            .join(", ");
        } else {
          errorMessage = String(responseData || "Unknown error occurred");
        }

        if (
          !errorMessage ||
          errorMessage === "{}" ||
          errorMessage.includes("[object Object]")
        ) {
          errorMessage = `Server error (${response.status}): Please try again`;
        }

        throw new Error(errorMessage);
      }

      return responseData;
    } catch (error) {
      console.error("Error saving learner target role:", error.message);
      console.error("Error stack:", error.stack);

      // Try to extract the most meaningful error message
      let errorMessage;
      if (
        !error.message ||
        error.message.includes("[object Object]") ||
        error.message === "{}"
      ) {
        errorMessage = "Failed to save target role. Please try again.";
      } else {
        errorMessage = error.message;
      }

      throw new Error(errorMessage);
    }
  },

  // Instructor APIs
  async createInstructorProfile(profileData) {
    const response = await fetch(`${API_URL}/api/instructors/profile`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profileData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail);
    }
    return response.json();
  },

  async createInstructorPreferences(data) {
    try {
      console.log("Sending instructor preferences with user ID:", data.user_id);
      if (!data.user_id) {
        throw new Error("User ID is required");
      }

      const response = await fetch(`${API_URL}/api/instructors/profile`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const responseData = await response.json();
      console.log("Instructor preferences response:", responseData);

      if (!response.ok) {
        throw new Error(
          responseData.detail ||
            responseData.message ||
            "Failed to save preferences"
        );
      }

      return responseData;
    } catch (error) {
      console.error("Error saving instructor preferences:", error);
      throw error;
    }
  },

  async createInstructorTargetRoles(data) {
    try {
      console.log("Sending instructor target roles:", data);

      // Use provided ID or generate one if not available
      const instructor_preference_id =
        data.instructor_preference_id ||
        self.crypto?.randomUUID?.() ||
        generateFallbackUUID();
      console.log("Using instructor_preference_id:", instructor_preference_id);

      // Format the request body to match the database schema
      const requestBody = {
        instructor_preference_id,
        role_type: typeof data.role_type === "object" ? data.role_type : {},
        interests: Array.isArray(data.interests)
          ? data.interests.join(",")
          : "",
        chat_message: String(data.chat_message || "").trim(),
        selected_skills: Array.isArray(data.selected_skills)
          ? data.selected_skills
              .map((skill) => String(skill).trim())
              .filter(Boolean)
              .join(",")
          : "",
      };

      console.log("Formatted request body:", requestBody);
      const apiEndpoint = `${API_URL}/api/v1/instructors/${instructor_preference_id}/target-role`;
      console.log("Making request to:", apiEndpoint);

      const response = await fetch(apiEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        credentials: "include",
        body: JSON.stringify(requestBody),
      });

      let responseData;
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.indexOf("application/json") !== -1) {
        responseData = await response.json().catch(() => ({}));
      } else {
        const text = await response.text();
        console.log("Raw response text:", text);
        try {
          responseData = JSON.parse(text);
        } catch (e) {
          responseData = { detail: text || "Unknown error occurred" };
        }
      }

      console.log("Response status:", response.status);
      console.log(
        "Response headers:",
        Object.fromEntries(response.headers.entries())
      );
      console.log("Instructor target roles response:", responseData);

      if (!response.ok) {
        let errorMessage;
        if (Array.isArray(responseData)) {
          errorMessage = responseData
            .map((err) => {
              if (typeof err === "object" && err !== null) {
                // Format validation errors nicely
                if (err.type === "missing") {
                  return `Missing required field: ${
                    err.loc[err.loc.length - 1]
                  }`;
                }
                if (err.type === "list_type") {
                  return `Invalid format for ${
                    err.loc[err.loc.length - 1]
                  }: should be a list`;
                }
                return err.msg || JSON.stringify(err);
              }
              return String(err);
            })
            .filter(Boolean)
            .join("; ");
        } else if (typeof responseData === "object" && responseData !== null) {
          errorMessage = Object.entries(responseData)
            .map(([key, value]) => {
              if (typeof value === "object") {
                return `${key}: ${JSON.stringify(value)}`;
              }
              return `${key}: ${value}`;
            })
            .filter((msg) => msg && !msg.includes("[object Object]"))
            .join(", ");
        } else {
          errorMessage = String(responseData || "Unknown error occurred");
        }

        if (
          !errorMessage ||
          errorMessage === "{}" ||
          errorMessage.includes("[object Object]")
        ) {
          errorMessage = `Server error (${response.status}): Please try again`;
        }

        throw new Error(errorMessage);
      }

      return responseData;
    } catch (error) {
      console.error("Error saving instructor target roles:", error.message);
      console.error("Error stack:", error.stack);

      // Try to extract the most meaningful error message
      let errorMessage;
      if (
        !error.message ||
        error.message.includes("[object Object]") ||
        error.message === "{}"
      ) {
        errorMessage = "Failed to save target roles. Please try again.";
      } else {
        errorMessage = error.message;
      }

      throw new Error(errorMessage);
    }
  },

  async updateInstructorInterests(data) {
    try {
      console.log("Updating instructor interests:", data);

      // Use provided ID or generate one if not available
      const instructor_preference_id =
        data.instructor_preference_id ||
        self.crypto?.randomUUID?.() ||
        generateFallbackUUID();
      console.log("Using instructor_preference_id:", instructor_preference_id);

      // Format the request body to match the database schema
      const requestBody = {
        instructor_preference_id,
        role_type: {}, // Keep existing role type
        interests: Array.isArray(data.interests)
          ? data.interests.join(",")
          : "",
        chat_message: "", // Will be set in step 3
        selected_skills: "", // Keep existing skills as empty string
      };

      console.log("Formatted request body:", requestBody);
      const apiEndpoint = `${API_URL}/api/v1/instructors/${instructor_preference_id}/update-interests`;
      console.log("Making request to:", apiEndpoint);

      const response = await fetch(apiEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        credentials: "include",
        body: JSON.stringify(requestBody),
      });

      let responseData;
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.indexOf("application/json") !== -1) {
        responseData = await response.json().catch(() => ({}));
      } else {
        const text = await response.text();
        console.log("Raw response text:", text);
        try {
          responseData = JSON.parse(text);
        } catch (e) {
          responseData = { detail: text || "Unknown error occurred" };
        }
      }

      console.log("Response status:", response.status);
      console.log(
        "Response headers:",
        Object.fromEntries(response.headers.entries())
      );
      console.log("Instructor interests response:", responseData);

      if (!response.ok) {
        throw new Error(
          responseData.detail ||
            responseData.message ||
            "Failed to update interests"
        );
      }

      return responseData;
    } catch (error) {
      console.error("Error updating instructor interests:", error.message);
      console.error("Error stack:", error.stack);
      throw new Error(error.message || "Failed to update interests");
    }
  },

  async completeInstructorOnboarding(data) {
    try {
      console.log("Completing instructor onboarding:", data);
      console.log("API URL:", API_URL);

      // Use provided ID or generate one if not available
      const instructor_preference_id =
        data.instructor_preference_id ||
        self.crypto?.randomUUID?.() ||
        generateFallbackUUID();
      console.log("Using instructor_preference_id:", instructor_preference_id);

      // Format the request body to match the database schema
      const requestBody = {
        instructor_preference_id,
        role_type: {}, // Keep existing role type
        interests: Array.isArray(data.interests)
          ? data.interests.join(",")
          : "",
        chat_message:
          data.chat_message?.trim() === "Not Sure! Chat with us.."
            ? ""
            : data.chat_message?.trim() || "",
        selected_skills: "", // Keep existing skills as empty string
        onboarding_completed: true,
      };

      console.log("Formatted request body:", requestBody);
      const apiEndpoint = `${API_URL}/api/v1/instructors/${instructor_preference_id}/complete-onboarding`;
      console.log("Making request to:", apiEndpoint);

      const response = await fetch(apiEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        credentials: "include",
        body: JSON.stringify(requestBody),
      });

      let responseData;
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.indexOf("application/json") !== -1) {
        responseData = await response.json().catch(() => ({}));
      } else {
        const text = await response.text();
        console.log("Raw response text:", text);
        try {
          responseData = JSON.parse(text);
        } catch (e) {
          responseData = { detail: text || "Unknown error occurred" };
        }
      }

      console.log("Response status:", response.status);
      console.log(
        "Response headers:",
        Object.fromEntries(response.headers.entries())
      );
      console.log("Instructor onboarding completion response:", responseData);

      if (!response.ok) {
        throw new Error(
          responseData.detail ||
            responseData.message ||
            "Failed to complete onboarding"
        );
      }

      return responseData;
    } catch (error) {
      console.error("Error completing instructor onboarding:", error.message);
      console.error("Error stack:", error.stack);
      throw new Error(error.message || "Failed to complete onboarding");
    }
  },

  async updateInstructorPreferences(profileId, preferences) {
    const response = await fetch(
      `${API_URL}/api/instructors/${profileId}/preferences`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(preferences),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail);
    }
    return response.json();
  },

  async updateInstructorFinancial(profileId, preferences) {
    const response = await fetch(
      `${API_URL}/api/instructors/${profileId}/financial`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(preferences),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail);
    }
    return response.json();
  },

  // Helper function to get UUID from numeric ID
  async getUserUUID(numericId) {
    try {
      const response = await fetch(`${API_URL}/api/users/${numericId}/uuid`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Failed to get user UUID");
      }

      const data = await response.json();
      return data.uuid;
    } catch (error) {
      console.error("Error getting user UUID:", error);
      throw error;
    }
  },
};

function generateFallbackUUID() {
  // Simple UUID v4 implementation that's deterministic for SSR
  const template = "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx";
  let d = new Date().getTime();
  return template.replace(/[xy]/g, function (c) {
    const r = (d + Math.random() * 16) % 16 | 0;
    d = Math.floor(d / 16);
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}
