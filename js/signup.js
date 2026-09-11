document.addEventListener("DOMContentLoaded", function () {

    const signupForm =
        document.getElementById("signupForm");

    const name =
        document.getElementById("name");

    const email =
        document.getElementById("email");

    const password =
        document.getElementById("password");

    const confirmPassword =
        document.getElementById("confirmPassword");


    const nameError =
        document.getElementById("nameError");

    const emailError =
        document.getElementById("emailError");

    const passwordError =
        document.getElementById("passwordError");

    const confirmPasswordError =
        document.getElementById(
            "confirmPasswordError"
        );


    const togglePassword =
        document.getElementById(
            "togglePassword"
        );

    const toggleConfirmPassword =
        document.getElementById(
            "toggleConfirmPassword"
        );


    /* =================================
       EMAIL VALIDATION
    ================================= */

    function isValidEmail(value) {

        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/
            .test(value);

    }


    /* =================================
       PASSWORD VISIBILITY
    ================================= */

    togglePassword.addEventListener(
        "click",
        function () {

            if (password.type === "password") {

                password.type = "text";

                togglePassword.textContent = "🙈";

            } else {

                password.type = "password";

                togglePassword.textContent = "👁";

            }

        }
    );


    toggleConfirmPassword.addEventListener(
        "click",
        function () {

            if (
                confirmPassword.type ===
                "password"
            ) {

                confirmPassword.type = "text";

                toggleConfirmPassword.textContent =
                    "🙈";

            } else {

                confirmPassword.type =
                    "password";

                toggleConfirmPassword.textContent =
                    "👁";

            }

        }
    );


    /* =================================
       SIGNUP
    ================================= */

    signupForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            /* Clear errors */

            nameError.textContent = "";

            emailError.textContent = "";

            passwordError.textContent = "";

            confirmPasswordError.textContent = "";


            const nameValue =
                name.value.trim();

            const emailValue =
                email.value.trim();

            const passwordValue =
                password.value;

            const confirmPasswordValue =
                confirmPassword.value;


            let valid = true;


            /* Name */

            if (nameValue === "") {

                nameError.textContent =
                    "Please enter your name.";

                valid = false;

            }


            /* Email */

            if (emailValue === "") {

                emailError.textContent =
                    "Please enter your email.";

                valid = false;

            } else if (
                !isValidEmail(emailValue)
            ) {

                emailError.textContent =
                    "Please enter a valid email.";

                valid = false;

            }


            /* Password */

            if (passwordValue === "") {

                passwordError.textContent =
                    "Please create a password.";

                valid = false;

            } else if (
                passwordValue.length < 6
            ) {

                passwordError.textContent =
                    "Password must contain at least 6 characters.";

                valid = false;

            }


            /* Confirm password */

            if (confirmPasswordValue === "") {

                confirmPasswordError.textContent =
                    "Please confirm your password.";

                valid = false;

            } else if (
                passwordValue !==
                confirmPasswordValue
            ) {

                confirmPasswordError.textContent =
                    "Passwords do not match.";

                valid = false;

            }


            if (!valid) {

                return;

            }


            /* =================================
               SEND DATA TO BACKEND
            ================================= */

            try {

                const response =
                    await fetch(
                        "http://localhost:5000/api/register",
                        {

                            method: "POST",

                            headers: {

                                "Content-Type":
                                    "application/json"

                            },

                            body: JSON.stringify({

                                name: nameValue,

                                email: emailValue,

                                password: passwordValue

                            })

                        }
                    );


                const data =
                    await response.json();


                /* Registration failed */

                if (!response.ok) {

                    alert(data.message);

                    return;

                }


                /* Registration successful */

                alert(
                    "Account created successfully!"
                );


                /* Go to login */

                window.location.href =
                    "login.html";

            }

            catch (error) {

                console.error(
                    "Signup error:",
                    error
                );

                alert(
                    "Unable to connect to the server."
                );

            }

        }
    );

});