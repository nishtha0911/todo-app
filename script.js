const inputBox = document.getElementById("input-box");
const listContainer = document.getElementById("list-container");
const prioritySelect = document.getElementById("priority-select");

function addtask() {
    if (inputBox.value === '') {
        alert("You must write something!");
        return;
    }

    let li = document.createElement("li");
    li.innerText = inputBox.value; //input text m jo value insert kroge wo li m jayega
    const priority = prioritySelect.value; //get the value of the selected priority
    li.classList.add("priority-" + priority); //add class to li based on the selected priority

    listContainer.appendChild(li);
    // cross sign add-><span> is an inline element — perfect for small things like icons, symbols, or short text.
    // It doesn’t break the layout like block elements (<div>, etc.).
    let span = document.createElement("span");
    span.innerHTML = "\u00d7"; //span m cross ka sign add
    li.appendChild(span); //li m span ko append kiya->parent-li ,child-span


    inputBox.value = ""; //input box ko khali karne ke liye
    prioritySelect.value = "low"; //reset the priority select to low after adding a task
    saveData(); //save data when ever add a task
    updateTaskCounts()

}
// ----------------------------------------------------->

// checked on click and cross sign for delete
// event delegation is used here
// event delegation is a technique where you attach a single event listener to a parent element instead of multiple listeners to child elements.
// This is efficient for handling events on dynamically added elements.
// In this case, the event listener is attached to the listContainer, and it checks if the clicked target is a <li> or a <span>.
// e is here->event object which contains information about the event that occurred, such as the target element that was clicked.

listContainer.addEventListener("click", function(e) { //listContainer m click hone par
    if (e.target.tagName === "LI")
    //agar click li par hua
    {
        e.target.classList.toggle("checked"); //li m checked class add ya remove
        updateTaskCounts()
        saveData(); //save data when ever we check or uncheck a task

    } else if (e.target.tagName === "SPAN") {
        e.target.parentElement.remove(); //span par click hone par uske parent ko remove kar do
        updateTaskCounts()
        saveData(); //save data when ever we delete a task      
    }
});
// localStorage.setItem() is used to save data.
// "data" is the key (a name for the saved value).
// listContainer.innerHTML is the value, i.e., the entire content of your <ul> list — including all <li> tasks.

function saveData() {
    localStorage.setItem("data", listContainer.innerHTML); //local storage m data ko save karna
}

function updateTaskCounts() {
    const total_tasks = listContainer.querySelectorAll('li').length;
    const completed_tasks = listContainer.querySelectorAll('li.checked').length;

    document.getElementById('total').innerText = total_tasks;
    document.getElementById('complete').innerText = completed_tasks;
}

//  This puts all the saved tasks back into the page, so you don’t lose them after refresh.
// When the page loads, it retrieves the saved tasks from localStorage and displays them in the listContainer.
// localStorage is a web storage API that allows you to store data in the browser.
function showdata() {
    listContainer.innerHTML = localStorage.getItem("data"); //local storage se data ko show karna 
    updateTaskCounts();
}
showdata(); //show data when the page loads

// to clear out the data in local storage-->
// function clearData() {
//     localStorage.clear(); // This removes all keys from localStorage
//     list_container.innerHTML = ""; // Clears the visible list as well
// }
// clearData();

// ----------------------------------------------------->additonal feature
// Double click to edit a task

listContainer.addEventListener("dblclick", function(e) {
    // 1..currrent task text fetch ------------>
    if (e.target.tagName === "LI") {
        const li = e.target;
        // 1. Get current text (without the "×" (cross sign)span)
        const span = li.querySelector("span");
        const currentText = li.firstChild.nodeValue.trim(); // get the text content of the li, excluding the span //innertext would include the span text too

        // 2. Create an <input> in its place------------>
        const input = document.createElement("input");
        input.type = "text";
        input.value = currentText; //This allows you to show the existing task text inside the input box so the user can edit it.

        input.classList.add("edit-input");
        // style to match (optional)
        input.style.width = "70%";
        input.style.fontSize = "17px";

        // input element create kr liya ab add krenge before span element in the li
        // 3. Replace the text node with the input
        li.insertBefore(input, span);
        li.firstChild.nodeValue = "";
        // remove the original text reason ======================>

        // This line is removing the original task text from the list item (<li>) when you double-click to edit it.
        // <li>Buy milk <span>×</span></li>
        // li.firstChild → refers to the text node "Buy milk "

        // li.querySelector("span") → refers to the cross (×) span

        // Now, you're adding an <input> before the span to allow editing.

        // But if you don't clear the original text node:

        // <li>Buy milk <input value="Buy milk"> <span>×</span></li>
        // ⬆️ This results in two copies of the same text:

        // one from li.firstChild (Buy milk)
        // and one from the input box (Buy milk)

        // So to prevent this duplication, we clear the text:

        // li.firstChild.nodeValue = "";
        // So it becomes:

        // <li><input value="Buy milk"> <span>×</span></li>
        // That way, only the input box shows the editable text, and the original static text is hidden temporarily.

        input.focus(); // focus for editing
        input.select(); // highlight all text

        // When the user finishes editing a task (by pressing Enter, clicking outside, or hitting Escape), we need to:

        // Save the new value if changed,

        // Cancel if empty or Escape is pressed,

        // Clean up the input box and restore the original display.
        // u have wriiten new text into input box till here========>


        // 4. Define a handler to finish editing
        function finishEditing() {
            const newText = input.value.trim();
            //if u write xomething in the input box
            if (newText) {
                li.removeChild(input); // Remove input box
                li.firstChild.nodeValue = newText + " "; // Show updated task text
                saveData(); // Save to localStorage
            } else {
                // if no text was typed, just keep the original task. Don’t allow empty tasks.
                li.removeChild(input);
                li.firstChild.nodeValue = currentText + " "; // Put back original task text
            }
            // cleanup listeners
            input.removeEventListener("blur", onBlur);
            input.removeEventListener("keydown", onKeydown);
        }

        function onBlur() {
            finishEditing();
        }

        function onKeydown(evt) {
            if (evt.key === "Enter") {
                finishEditing();
            } else if (evt.key === "Escape") {
                // cancel edits
                li.removeChild(input);
                li.firstChild.nodeValue = currentText + " ";
                input.removeEventListener("blur", onBlur);
                input.removeEventListener("keydown", onKeydown);
            }
        }

        // 5. Wire up events
        input.addEventListener("blur", onBlur);
        input.addEventListener("keydown", onKeydown);
    }

});
// workflow of editing--->
// dbclick ->function call 
// get current text -> create input box -> replace text with input box -> focus on input box
// -> define handler to finish editing -> onblur and keydown
// onblur->In your code: It means “if the user clicks somewhere else after editing, save the new text (or cancel if empty).”
// It's useful to automatically finalize the edit even if the user forgets to press Enter.
// after writing something in the input box, save the new value if changed or cancel if empty

// onkeydown->if Enter is pressed, save the new value, if Escape is pressed, cancel the edits.

// why remove event listener --->
//         ar hum listener nahi hataate, aur user phir se double-click karega, toh purane wale listener bhi kaam karte rahenge.

// Jaise:
// 1st time double-click → listener lag gaya
// 2nd time double-click → phir se wahi listener lag gaya
// Ab 2 listeners active hain! Jab user Enter dabayega, function 2 bar chalega!
//  This causes bugs: finishEditing() multiple times chalega, unexpected results.

// Isiliye:
// Jab edit complete ho jaye, hum:


// input.removeEventListener("blur", onBlur);
// input.removeEventListener("keydown", onKeydown);
// yeh likh ke clean-up karte hain.

//  Toh kab call hote hain yeh listeners?
// Jab user:

// blur kare (input se bahar click kare)

// ya Enter ya Escape dabaye

// Tab finishEditing() chalega, aur uske andar hum listener hata rahe hain, taki agle double-click pe fresh start ho.