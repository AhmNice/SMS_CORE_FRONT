const newObject = {
  name: "sherifa",
  age: 14,
  class: "jss 1",
  email: "",
  phoneNumber: null,
  regNumber: undefined,
  score:0
};

let cleaned = {};

for (const [key, value] of Object.entries(newObject)) {
  if (value || value === 0) {
    cleaned = { ...cleaned, [key]: value };
  }
}
const cleaned2 = Object.fromEntries(
  Object.entries(newObject).filter(([_, value])=> value || value === 0)
)
console.log(cleaned2);


