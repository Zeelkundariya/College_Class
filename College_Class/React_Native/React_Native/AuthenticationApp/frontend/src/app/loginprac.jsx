import { View, Button, Text, Alert } from "react-native";
import { useState } from "react";
import { TextInput } from "react-native/types_generated/index";

export default function LoginScreen() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("")

    const handleLogin = async () => {
        try {
            const response = await fetch("",
                {
                    method:"POST",
                    headers:{
                        "content-Type":"application/json"
                    },
                    body:JSON.stringify({
                        email:email,
                         password:password
                    })
                }
            );

            const data =  await response.json();

            Alert.alert(data.messaege)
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
                onchangeText={setEmail} />

            <TextInput
                placeholder="Password"
                value={password}
                onchangeText={setPassword} />

            <Button title="login" onPress={handleLogin} />
        </View>
    )
}