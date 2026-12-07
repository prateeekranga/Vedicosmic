/**
 * Common first names, single given names only, used to show which names add to a Chaldean
 * compound number. Each name's total is worked out by the engine when a page is built, so the
 * pages and the Chaldean calculator cannot disagree. No surnames and no full names of real people.
 */
import { chaldeanName } from '@/engine/numerology';

/** Given names common in India. */
export const INDIAN_NAMES: readonly string[] = [
  'Aarav', 'Aditya', 'Abhishek', 'Akash', 'Amit', 'Anil', 'Ankit', 'Anand', 'Arjun', 'Arun', 'Ashok', 'Deepak', 'Dev', 'Dinesh',
  'Gaurav', 'Harsh', 'Hemant', 'Himanshu', 'Ishaan', 'Jatin', 'Karan', 'Kunal', 'Lakshman', 'Manish', 'Mohan', 'Naveen', 'Nikhil',
  'Nitin', 'Pankaj', 'Piyush', 'Pranav', 'Rahul', 'Rajesh', 'Rakesh', 'Ramesh', 'Ravi', 'Rohan', 'Rohit', 'Sachin', 'Sameer',
  'Sandeep', 'Sanjay', 'Shyam', 'Siddharth', 'Sumit', 'Sunil', 'Suresh', 'Tarun', 'Varun', 'Vijay', 'Vikas', 'Vikram', 'Vinay',
  'Vishal', 'Yash', 'Yogesh', 'Krishna', 'Ganesh', 'Mahesh', 'Gopal', 'Madhav', 'Kabir', 'Ayaan', 'Vivaan', 'Reyansh', 'Aryan',
  'Kartik', 'Tushar', 'Mayank', 'Rishi', 'Om', 'Naman', 'Parth', 'Dhruv', 'Ritesh', 'Anuj', 'Manoj', 'Prakash', 'Girish', 'Lalit',
  'Mukesh', 'Kishore', 'Ajay', 'Alok', 'Atul', 'Bharat', 'Chetan', 'Darshan', 'Hari', 'Kailash', 'Mihir',
  'Aanya', 'Aditi', 'Ananya', 'Anjali', 'Anita', 'Anushka', 'Archana', 'Asha', 'Bhavna', 'Deepa', 'Divya', 'Gauri', 'Geeta', 'Isha',
  'Kavita', 'Kiran', 'Komal', 'Lakshmi', 'Mamta', 'Meera', 'Neha', 'Nisha', 'Pooja', 'Prachi', 'Pragya', 'Priya', 'Priyanka',
  'Radha', 'Rekha', 'Renu', 'Riya', 'Rupa', 'Saanvi', 'Sakshi', 'Sangeeta', 'Sarita', 'Savita', 'Seema', 'Shanti', 'Sheetal',
  'Shilpa', 'Shreya', 'Shweta', 'Simran', 'Sneha', 'Sunita', 'Swati', 'Tanvi', 'Uma', 'Usha', 'Vandana', 'Varsha', 'Vidya', 'Ishita',
  'Kavya', 'Nidhi', 'Pallavi', 'Rashmi', 'Roshni', 'Smita', 'Vaishnavi', 'Yamini', 'Gayatri', 'Kalyani', 'Radhika', 'Rukmini',
  'Sumitra', 'Madhuri', 'Mohini', 'Nandini', 'Ashwini', 'Padmini', 'Revathi', 'Saraswati', 'Jyotsna', 'Aishwarya', 'Meenakshi',
  'Shakuntala', 'Annapurna', 'Sulochana', 'Vasudha', 'Chandrika', 'Rajeshwari', 'Parvathi', 'Shobhana', 'Maheshwari', 'Bhagyashree',
  'Jayalakshmi', 'Priyadarshini', 'Vijayalakshmi', 'Lakshmipriya', 'Kameshwari', 'Shantanu', 'Narendra', 'Rajendra', 'Jitendra',
  'Gajendra', 'Ravindra', 'Mahendra', 'Surendra', 'Virendra', 'Devendra', 'Dharmendra', 'Bhupendra', 'Gangadhar', 'Jagannath',
  'Satyanarayan', 'Ramakrishna', 'Rameshwar', 'Chidambaram', 'Subramanian', 'Padmanabhan', 'Venkatesh', 'Vishwanath',
  'Raghunandan', 'Raghavendra', 'Ramachandran', 'Shivshankar', 'Lakshminarayan', 'Parameshwar', 'Harishankar', 'Narasimha',
  'Dhananjay', 'Seshadri', 'Chandrashekhar', 'Venugopal', 'Purushottam', 'Harshavardhan', 'Krishnamurthy', 'Trivikram',
  'Chandramouli', 'Pushpendra', 'Gopalakrishnan', 'Bhuvaneshwari', 'Chandrasekaran', 'Muthukumar', 'Balasubramanian', 'Ravichandran',
  'Vishnuvardhan',
];

/** Given names common in other parts of the world. */
export const WORLD_NAMES: readonly string[] = [
  'James', 'John', 'Robert', 'Michael', 'William', 'David', 'Richard', 'Joseph', 'Thomas', 'Charles', 'Daniel', 'Matthew', 'Anthony',
  'Mark', 'Paul', 'Steven', 'Andrew', 'Kenneth', 'Joshua', 'Kevin', 'Brian', 'George', 'Edward', 'Ronald', 'Timothy', 'Jason', 'Ryan',
  'Jacob', 'Gary', 'Nicholas', 'Eric', 'Jonathan', 'Stephen', 'Scott', 'Brandon', 'Benjamin', 'Samuel', 'Gregory', 'Frank',
  'Alexander', 'Raymond', 'Patrick', 'Jack', 'Dennis', 'Jerry', 'Tyler', 'Aaron', 'Henry', 'Douglas', 'Peter', 'Adam', 'Nathan',
  'Zachary', 'Walter', 'Kyle', 'Harold', 'Arthur', 'Gerald', 'Roger', 'Keith', 'Jeremy', 'Terry', 'Lawrence', 'Sean', 'Albert', 'Joe',
  'Ethan', 'Austin', 'Jesse', 'Willie', 'Billy', 'Bryan', 'Bruce', 'Jordan', 'Ralph', 'Roy', 'Noah', 'Dylan', 'Eugene', 'Wayne', 'Alan',
  'Juan', 'Louis', 'Russell', 'Gabriel', 'Randy', 'Philip', 'Harry', 'Vincent', 'Bobby', 'Johnny', 'Logan', 'Oliver', 'Liam', 'Lucas',
  'Mason', 'Elijah', 'Leo', 'Max', 'Felix', 'Oscar', 'Hugo', 'Theo', 'Finn', 'Ben', 'Sam', 'Tom', 'Luke', 'Jake', 'Dan', 'Tim', 'Joel',
  'Ian', 'Neil', 'Colin', 'Craig', 'Simon', 'Martin', 'Stuart', 'Graham', 'Trevor', 'Barry', 'Clive', 'Dominic', 'Julian', 'Damian',
  'Marcus', 'Leon', 'Victor', 'Edwin', 'Vernon', 'Hector', 'Ivan', 'Stefan', 'Mateo', 'Diego', 'Carlos', 'Pablo', 'Miguel', 'Rafael',
  'Sergio', 'Andre', 'Pierre', 'Jean', 'Luca', 'Marco', 'Paolo', 'Stefano', 'Hans', 'Lars', 'Jonas', 'Erik', 'Nils', 'Kenji', 'Hiro',
  'Omar', 'Ali', 'Hassan', 'Ahmed', 'Yusuf', 'Ibrahim', 'Tariq', 'Imran', 'Faisal', 'Karim', 'Nadeem', 'Salman', 'Farhan', 'Irfan',
  'Rizwan', 'Adnan', 'Christopher', 'Sebastian', 'Theodore', 'Nathaniel', 'Frederick', 'Maximus', 'Maximilian', 'Leopold',
  'Konstantin', 'Zacharias', 'Bartholomew', 'Wolfgang',
  'Mary', 'Patricia', 'Jennifer', 'Linda', 'Elizabeth', 'Barbara', 'Susan', 'Jessica', 'Sarah', 'Karen', 'Lisa', 'Nancy', 'Betty',
  'Margaret', 'Sandra', 'Ashley', 'Kimberly', 'Emily', 'Donna', 'Michelle', 'Dorothy', 'Carol', 'Amanda', 'Melissa', 'Deborah',
  'Stephanie', 'Rebecca', 'Sharon', 'Laura', 'Cynthia', 'Kathleen', 'Amy', 'Angela', 'Shirley', 'Anna', 'Brenda', 'Pamela', 'Emma',
  'Nicole', 'Helen', 'Samantha', 'Katherine', 'Christine', 'Debra', 'Rachel', 'Carolyn', 'Janet', 'Catherine', 'Maria', 'Heather',
  'Diane', 'Ruth', 'Julie', 'Olivia', 'Joyce', 'Virginia', 'Victoria', 'Kelly', 'Lauren', 'Christina', 'Joan', 'Evelyn', 'Judith',
  'Megan', 'Andrea', 'Cheryl', 'Hannah', 'Jacqueline', 'Martha', 'Gloria', 'Teresa', 'Ann', 'Sara', 'Madison', 'Frances', 'Kathryn',
  'Janice', 'Jean', 'Abigail', 'Alice', 'Julia', 'Judy', 'Sophia', 'Grace', 'Denise', 'Amber', 'Doris', 'Marilyn', 'Danielle',
  'Beverly', 'Isabella', 'Theresa', 'Diana', 'Natalie', 'Brittany', 'Charlotte', 'Marie', 'Alexis', 'Lori', 'Chloe', 'Mia', 'Ella',
  'Ava', 'Amelia', 'Harper', 'Zoe', 'Lily', 'Ruby', 'Rose', 'Eva', 'Nora', 'Ivy', 'Maya', 'Layla', 'Leah', 'Hazel', 'Violet', 'Stella',
  'Lucy', 'Molly', 'Holly', 'Poppy', 'Daisy', 'Freya', 'Sienna', 'Imogen', 'Ellie', 'Jade', 'Fiona', 'Gemma', 'Hayley', 'Tracy',
  'Sally', 'Wendy', 'Jane', 'Joanne', 'Paula', 'Yvonne', 'Zara', 'Aisha', 'Fatima', 'Amina', 'Leila', 'Salma', 'Noor', 'Yasmin',
  'Mariam', 'Sofia', 'Elena', 'Carmen', 'Lucia', 'Camila', 'Valentina', 'Giulia', 'Chiara', 'Greta', 'Ingrid', 'Astrid', 'Freja',
  'Sigrid', 'Mei', 'Yuki', 'Sakura', 'Hana', 'Aiko', 'Anastasia', 'Cassandra', 'Josephine', 'Genevieve', 'Penelope', 'Bernadette',
  'Evangeline', 'Gwendolyn', 'Guinevere', 'Esmeralda', 'Alexandra', 'Seraphina', 'Philippa', 'Bridget', 'Scarlett', 'Rosalind',
  'Ekaterina', 'Svetlana', 'Constantine', 'Theophilus', 'Humphrey', 'Ebenezer', 'Christoph', 'Evangelos',
];

/** A name and its Chaldean total, as the engine counts it. */
export interface NameTotal { name: string; total: number }

const totalOf = (name: string): number => chaldeanName(name)?.compound ?? 0;

/**
 * Names from the lists whose Chaldean total is exactly `n`: up to `indian` Indian names and `world`
 * others, each group in alphabetical order, no name twice.
 */
export function namesAdding(n: number, indian = 5, world = 4): NameTotal[] {
  const seen = new Set<string>();
  const pick = (list: readonly string[], limit: number): NameTotal[] => {
    const out: NameTotal[] = [];
    for (const name of [...list].sort((a, b) => a.localeCompare(b))) {
      if (out.length >= limit) break;
      if (seen.has(name) || totalOf(name) !== n) continue;
      seen.add(name);
      out.push({ name, total: n });
    }
    return out;
  };
  const first = pick(INDIAN_NAMES, indian);
  return [...first, ...pick(WORLD_NAMES, world)];
}
