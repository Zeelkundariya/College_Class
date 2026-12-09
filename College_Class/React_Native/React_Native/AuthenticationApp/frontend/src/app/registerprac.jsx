import { useState } from "react";
import { View, Button, Alert, Text } from "react-native";
import { TextInput } from "react-native/types_generated/index";

export default function AuthenticationScreen() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleRegister = async () => {
        try{
            const response = await fetch("http://localhost:5000/api/auth/register",
                {
                    method:"POST",
                    headers:{
                        "Content-Type":"application/json",
                    },

                    body:JSON.stringify({
                        email:email,
                        password:password,
                    })
                }
            );
            const data = await response.json();

            Alert.alert("data.message");
        }
        catch(error){
            Alert.alert("Something went wrong")
        }
    }
    return (
        <View>
            <TextInput
                placeholder="Email"
                value={email}
                onChangeText={setEmail}
                style={{
                    borderWidth: 1,
                    marginTop: 20,
                    padding: 10
                }} />

            <TextInput
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                style={{
                    borderWidth: 1,
                    marginTop: 20,
                    padding: 10
                }} />


            <Button title="Register" onPress={handleRegister} />
        </View>
    )
}