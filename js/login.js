document.addEventListener("DOMContentLoaded", function () {

    const loginForm =
        document.getElementById("loginForm");

    const email =
        document.getElementById("email");

    const password =
        document.getElementById("password");

    const emailError =
        document.getElementById("emailError");

    const passwordError =
        document.getElementById("passwordError");

    const togglePassword =
        document.getElementById("togglePassword");

    const forgotPassword =
        document.getElementById("forgotPassword");

    const signupLink =
        document.getElementById("signupLink");


    /* =================================
       EMAIL VALIDATION
    ================================= */

    function isValidEmail(value) {

        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/
            .test(value);

    }


    /* =================================
       SHOW / HIDE PASSWORD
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


    /* =================================
       LOGIN
    ================================= */

    loginForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            emailError.textContent = "";

            passwordError.textContent = "";


            const emailValue =
                email.value.trim();

            const passwordValue =
                password.value.trim();


            let valid = true;


            /* Email validation */

            if (emailValue === "") {

                emailError.textContent =
                    "Please enter your email.";

                valid = false;

            } else if (!isValidEmail(emailValue)) {

                emailError.textContent =
                    "Please enter a valid email.";

                valid = false;

            }


            /* Password validation */

            if (passwordValue === "") {

                passwordError.textContent =
                    "Please enter your password.";

                valid = false;

            } else if (passwordValue.length < 6) {

                passwordError.textContent =
                    "Password must contain at least 6 characters.";

                valid = false;

            }


            if (!valid) {
                return;
            }


            /* =================================
               SEND LOGIN REQUEST TO BACKEND
            ================================= */

            try {

                const response =
                    await fetch(
                        "http://localhost:5000/api/login",
                        {

                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body: JSON.stringify({

                                email: emailValue,

                                password: passwordValue

                            })

                        }
                    );


                const data =
                    await response.json();


                /* Login failed */

                if (!response.ok) {

                    alert(data.message);

                    return;

                }


                /* Login successful */

                localStorage.setItem(
                    "travelExploreToken",
                    data.token
                );


                localStorage.setItem(
                    "travelExploreUser",
                    JSON.stringify(data.user)
                );


                alert(
                    "Login successful! Welcome to Travel Explore."
                );


                console.log(
                    "Logged in user:",
                    data.user
                );


                /* Redirect */

                window.location.href =
                    "../index.html";


            } catch (error) {

                console.error(
                    "Login error:",
                    error
                );


                alert(
                    "Unable to connect to the server. Please start the backend."
                );

            }

        }
    );


    /* =================================
       FORGOT PASSWORD
    ================================= */

    forgotPassword.addEventListener(
    "click",
    function (event) {

        event.preventDefault();

        const emailValue =
            email.value.trim();


        if (emailValue === "") {

            alert(
                "Please enter your email first."
            );

            email.focus();

            return;
        }


        if (!isValidEmail(emailValue)) {

            alert(
                "Please enter a valid email."
            );

            email.focus();

            return;
        }


        fetch(
            "http://localhost:5000/api/forgot-password",
            {

                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({
                    email: emailValue
                })

            }
        )
        .then(response => response.json())

        .then(data => {

            if (!data.success) {

                alert(data.message);

                return;

            }


            /*
             * DEMO ONLY:
             * Normally the token would be sent
             * to the user's email.
             */

            alert(
                "Reset token generated.\n\n" +
                "For testing, your reset token is:\n\n" +
                data.resetToken
            );


            /*
             * Open reset page with token
             */

            window.location.href =
                "reset-password.html?token=" +
                encodeURIComponent(
                    data.resetToken
                );

        })

        .catch(error => {

            console.error(error);

            alert(
                "Unable to connect to the server."
            );

        });

    }
);


    /* =================================
       SIGN UP
    ================================= */

    signupLink.addEventListener(
        "click",
        function (event) {

            event.preventDefault();

            alert(
                "Sign up page will be added soon."
            );

        }
    );

});