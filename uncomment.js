// - - - - - - - - - - - CONSTANTES - - - - - - - - - - -

const inputNewTask = document.getElementById("novaTasca");
const buttonAddTask = document.getElementById("afegirBtn");
const buttonExport = document.getElementById("exportarBtn");
const inputImport = document.getElementById("importarInput");
const listTask = document.getElementById("llistaTasques");
const buttonImport = document.getElementById("importarBtn");


// - - - - - - - - - - ÚTILES - - - - - - - - - -

function saveTasks() {
    const taskList = [];

    const allTasks = document.querySelectorAll("#llistaTasques li");

    allTasks.forEach(function (li) {
        const task = {
            text: li.querySelector(".tasca-text").textContent,
            completed: li.classList.contains("completada")
        };

        taskList.push(task);
    });

    localStorage.setItem("Tasks", JSON.stringify(taskList));
}


function renderTasks(task) {
    const li = document.createElement("li");
    const p = document.createElement("p");
    const buttonDelete = document.createElement("button");

    p.className = "tasca-text";
    p.textContent = task.text || task;
    p.addEventListener("click", toggleCompleted);

    buttonDelete.className = "eliminarBtn";
    buttonDelete.textContent = "Eliminar";
    buttonDelete.addEventListener("click", deleteTask);

    if (task.completed === true) {
        li.classList.add("completada");
    }

    li.appendChild(p);
    li.appendChild(buttonDelete);
    listTask.appendChild(li);
}


function loadTasks() {
    const storedTasks = localStorage.getItem("Tasks");
    const taskList = JSON.parse(storedTasks);

    taskList.forEach(task => renderTasks(task));
}


// - - - - - - - FUNCIONES PRINCIPALES - - - - - - -

function addTask() {
    if (inputNewTask.value !== "") {
        const task = inputNewTask.value;

        renderTasks(task);
        saveTasks();

        inputNewTask.value = "";
    } else {
        alert("No puedes dejar este campo vacío");
        return;
    }
}


function toggleCompleted() {
    this.parentElement.classList.toggle("completada");
    saveTasks();
}


function deleteTask() {
    this.parentElement.remove();
    saveTasks();
}


// - - - - - - - FUNCIONES EXPORT - IMPORT - - - - - - -

function exportToXML() {
    const storedTasks = localStorage.getItem("Tasks");
    const taskList = JSON.parse(storedTasks);

    if (taskList.length === 0) {
        alert("No puedes generar un archivo sin tareas");
        return;
    }

    let xmlContent = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xmlContent += '<tasks>\n';

    taskList.forEach(function (task) {
        xmlContent += '    <task completed="' + task.completed + '">';
        xmlContent += task.text;
        xmlContent += '</task>\n';
    });

    xmlContent += '</tasks>';

    let blob = new Blob([xmlContent], { type: "text/xml" });
    let url = URL.createObjectURL(blob);

    let a = document.createElement("a");
    a.href = url;
    a.download = "tasksList.xml";
    document.body.appendChild(a);

    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}


function importXml() {
    let file = inputImport.files[0];

    if (!file) {
        alert("Selecciona primero un fichero XML.");
        return;
    }

    let reader = new FileReader();
    reader.onload = function (element) {
        let xmlText = element.target.result;
        let parser = new DOMParser();
        let xmlDoc = parser.parseFromString(xmlText, "application/xml");

        const taskNodes = Array.from(xmlDoc.getElementsByTagName("task"));
        let tasks = [];

        taskNodes.forEach(taskNode => {
            const task = {
                text: taskNode.textContent,
                completed: taskNode.getAttribute("completed") === "true"
            };

            tasks.push(task);
        });

        localStorage.setItem("Tasks", JSON.stringify(tasks));
    };

    reader.readAsText(file);
    alert('Se importó el archivo xml, pulsa "Importar XML"');
}


// - - - - - - - - - - LISTENERS - -- - - - - - - - -

buttonAddTask.addEventListener("click", addTask);
buttonImport.addEventListener("click", loadTasks);
document.addEventListener("DOMContentLoaded", loadTasks);
buttonExport.addEventListener("click", exportToXML);
inputImport.addEventListener("change", importXml);

document.addEventListener("keydown", function (keylog) {
    if (keylog.key === "Enter") {
        addTask();
    }
});