document.addEventListener("DOMContentLoaded", function () {

    const form =
        document.getElementById("resetForm");

    const token =
        document.getElementById("token");

    const newPassword =
        document.getElementById("newPassword");

    const confirmPassword =
        document.getElementById("confirmPassword");

    const tokenError =
        document.getElementById("tokenError");

    const passwordError =
        document.getElementById("passwordError");

    const confirmError =
        document.getElementById("confirmError");

    const tokenFromUrl =
        new URLSearchParams(window.location.search).get("token");

    if (tokenFromUrl) {
        token.value = tokenFromUrl;
    }


    form.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();

            tokenError.textContent = "";

            passwordError.textContent = "";

            confirmError.textContent = "";


            const tokenValue =
                token.value.trim();

            const passwordValue =
                newPassword.value;

            const confirmValue =
                confirmPassword.value;


            let valid = true;


            if (tokenValue === "") {

                tokenError.textContent =
                    "Please enter the reset token.";

                valid = false;

            }


            if (passwordValue.length < 6) {

                passwordError.textContent =
                    "Password must contain at least 6 characters.";

                valid = false;

            }


            if (passwordValue !== confirmValue) {

                confirmError.textContent =
                    "Passwords do not match.";

                valid = false;

            }


            if (!valid) {
                return;
            }


            try {

                const response =
                    await fetch(
                        "http://localhost:5000/api/reset-password",
                        {

                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body: JSON.stringify({

                                token: tokenValue,

                                newPassword: passwordValue

                            })

                        }
                    );


                const data =
                    await response.json();


                if (!response.ok) {

                    alert(data.message);

                    return;

                }


                alert(
                    "Password reset successfully!"
                );


                window.location.href =
                    "login.html";


            } catch (error) {

                console.error(error);

                alert(
                    "Unable to connect to the server."
                );

            }

        }
    );

});