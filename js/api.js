export class Api {
    static async searchUsers(query) {
        try {
            const res = await fetch(`https://jsonplaceholder.typicode.com/users?username_like=${query}`);
            const data = await res.json();
            return data.map(user => ({
                id: user.id,
                username: user.username,
                name: user.name,
                photo: `https://robohash.org/${user.id}?set=set4&bgset=bg2` 
            }));
        } catch (error) {
            console.error("Search API Error:", error);
            return [];
        }
    }

    static async getFunFact() {
        try {
            const res = await fetch('https://uselessfacts.jsph.pl/api/v2/facts/random?language=en');
            const data = await res.json();
            return data.text;
        } catch (error) {
            console.log("Fact API Error:", error);
            return;
        }
    }
}